import { describe, expect, it } from "vitest";
import { parseWikipediaHtml, parseBasicHtml } from "./parser.js";

describe("parseWikipediaHtml", () => {
  it("extracts title from #firstHeading", () => {
    const html = `
      <html>
        <head><title>AI - Wikipedia</title></head>
        <body>
          <h1 id="firstHeading">Artificial Intelligence</h1>
          <div id="mw-content-text">
            <div class="mw-parser-output">
              <p>AI is the simulation of human intelligence processes by machines.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    const result = parseWikipediaHtml(html);
    expect(result.title).toBe("Artificial Intelligence");
    expect(result.text).toContain("AI is the simulation");
  });

  it("removes noise elements (tables, nav, scripts)", () => {
    const html = `
      <html>
        <body>
          <div id="mw-content-text">
            <div class="mw-parser-output">
              <p>Main content paragraph.</p>
              <table class="infobox"><tr><td>Infobox noise</td></tr></table>
              <nav class="navigation">Navigation noise</nav>
              <script>console.log('script noise');</script>
              <p>Another paragraph.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    const result = parseWikipediaHtml(html);
    expect(result.text).toContain("Main content");
    expect(result.text).toContain("Another paragraph");
    expect(result.text).not.toContain("Infobox noise");
    expect(result.text).not.toContain("Navigation noise");
    expect(result.text).not.toContain("script noise");
  });

  it("handles missing firstHeading gracefully", () => {
    const html = `
      <html>
        <body>
          <div id="mw-content-text">
            <div class="mw-parser-output">
              <p>Content without title.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    const result = parseWikipediaHtml(html);
    expect(result.title).toBeUndefined();
    expect(result.text).toContain("Content without title");
  });

  it("handles empty content", () => {
    const html = `<html><body></body></html>`;
    const result = parseWikipediaHtml(html);
    expect(result.title).toBeUndefined();
    expect(result.text).toBeUndefined();
  });

  it("falls back to h1 when #firstHeading is missing", () => {
    const html = `
      <html>
        <body>
          <h1>Fallback Title</h1>
          <div id="mw-content-text">
            <div class="mw-parser-output">
              <p>Some content.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    const result = parseWikipediaHtml(html);
    expect(result.title).toBe("Fallback Title");
    expect(result.text).toContain("Some content");
  });

  it("normalizes whitespace in text", () => {
    const html = `
      <html>
        <body>
          <div id="mw-content-text">
            <div class="mw-parser-output">
              <p>Text   with    multiple     spaces</p>
              <p>Text
              with
              newlines</p>
            </div>
          </div>
        </body>
      </html>
    `;
    const result = parseWikipediaHtml(html);
    expect(result.text).not.toContain("  "); // No double spaces
    expect(result.text).toContain("Text with multiple spaces");
    expect(result.text).toContain("Text with newlines");
  });

  it("handles complex Wikipedia structure", () => {
    const html = `
      <html>
        <head><title>Machine Learning - Wikipedia</title></head>
        <body>
          <h1 id="firstHeading">Machine Learning</h1>
          <div id="mw-content-text">
            <div class="mw-parser-output">
              <p>Machine learning (ML) is a field of study in artificial intelligence.</p>
              <table class="infobox vevent">
                <tbody><tr><th colspan="2" class="infobox-above summary">Machine Learning</th></tr></tbody>
              </table>
              <p>ML algorithms build models based on sample data.</p>
              <nav role="navigation" aria-label="Contents">
                <h2>Contents</h2>
                <ul><li>1 History</li><li>2 Overview</li></ul>
              </nav>
              <h2>History</h2>
              <p>The term machine learning was coined in 1959.</p>
              <style>
                .mw-parser-output .infobox { background: #f9f9f9; }
              </style>
              <script>
                var mw = window.mw || {};
              </script>
            </div>
          </div>
        </body>
      </html>
    `;
    const result = parseWikipediaHtml(html);
    expect(result.title).toBe("Machine Learning");
    expect(result.text).toContain("field of study in artificial intelligence");
    expect(result.text).toContain("ML algorithms build models");
    expect(result.text).toContain("The term machine learning was coined");
    expect(result.text).not.toContain("infobox");
    expect(result.text).not.toContain("Contents");
    expect(result.text).not.toContain("mw-parser-output");
    expect(result.text).not.toContain("var mw");
  });
});

describe("parseBasicHtml", () => {
  it("extracts title from <title> tag", () => {
    const html = `
      <html>
        <head><title>Basic Page</title></head>
        <body><p>Content here.</p></body>
      </html>
    `;
    const result = parseBasicHtml(html);
    expect(result.title).toBe("Basic Page");
    expect(result.text).toContain("Content here");
  });

  it("uses custom title pattern when provided", () => {
    const html = `
      <html>
        <head><title>Page Title</title></head>
        <body><h1>Custom Title</h1><p>Content</p></body>
      </html>
    `;
    const result = parseBasicHtml(html, { titlePattern: "<h1>(.*?)</h1>" });
    expect(result.title).toBe("Custom Title");
  });

  it("uses custom body pattern when provided", () => {
    const html = `
      <html>
        <body>
          <div class="header">Header content</div>
          <main>Main content here</main>
          <div class="footer">Footer content</div>
        </body>
      </html>
    `;
    const result = parseBasicHtml(html, { bodyPattern: "<main>(.*?)</main>" });
    expect(result.text).toContain("Main content");
    expect(result.text).not.toContain("Header content");
    expect(result.text).not.toContain("Footer content");
  });

  it("strips all HTML tags", () => {
    const html = `
      <html>
        <body>
          <p>Paragraph with <strong>bold</strong> and <em>italic</em> text.</p>
          <div>Nested <span>elements</span>.</div>
        </body>
      </html>
    `;
    const result = parseBasicHtml(html);
    expect(result.text).not.toContain("<");
    expect(result.text).not.toContain(">");
    expect(result.text).toContain("Paragraph with bold and italic text");
    expect(result.text).toContain("Nested elements");
  });

  it("removes script and style tags completely", () => {
    const html = `
      <html>
        <body>
          <p>Visible content.</p>
          <script>alert('hidden');</script>
          <style>.class { color: red; }</style>
          <p>More visible content.</p>
        </body>
      </html>
    `;
    const result = parseBasicHtml(html);
    expect(result.text).toContain("Visible content");
    expect(result.text).toContain("More visible content");
    expect(result.text).not.toContain("alert");
    expect(result.text).not.toContain("color: red");
  });

  it("handles empty body", () => {
    const html = `<html><head><title>Empty</title></head><body></body></html>`;
    const result = parseBasicHtml(html);
    expect(result.title).toBe("Empty");
    expect(result.text).toBeUndefined();
  });

  it("normalizes multiple spaces", () => {
    const html = `
      <html>
        <body>
          <p>Text    with     excessive      spaces</p>
        </body>
      </html>
    `;
    const result = parseBasicHtml(html);
    expect(result.text).toBe("Text with excessive spaces");
  });
});
