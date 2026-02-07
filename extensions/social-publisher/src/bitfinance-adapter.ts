import type { PublishTask, PublishResult } from "@openclaw/content-core";

export type BitFinancePublisherConfig = {
  enabled: boolean;
  apiUrl: string;
  authToken?: string;
  dryRun?: boolean;
};

export type BitFinancePublisher = {
  publish(task: PublishTask): Promise<PublishResult>;
};

/**
 * 创建 BitFinance 发布器
 *
 * 将内容发布到 BitFinance Web3 新闻系统
 */
export const createBitFinancePublisher = (config: BitFinancePublisherConfig): BitFinancePublisher => {
  const { enabled, apiUrl, authToken, dryRun } = config;

  return {
    async publish(task: PublishTask): Promise<PublishResult> {
      const result: PublishResult = {
        taskId: task.id,
        contentId: task.contentId,
        platform: "bitfinance",
        status: "failed",
      };

      if (!enabled) {
        result.status = "skipped";
        result.errorMessage = "BitFinance publisher is disabled";
        return result;
      }

      if (dryRun) {
        result.status = "skipped";
        result.errorMessage = "dry-run mode enabled";
        return result;
      }

      try {
        // 准备发布数据
        const publishData = {
          title: extractTitle(task.bundle.text || ""),
          content: task.bundle.text || "",
          summary: extractSummary(task.bundle.text || ""),
          category: task.metadata?.category || "General",
          tags: task.metadata?.tags || [],
          sourceType: task.metadata?.sourceType || "website",
          sourceAccount: task.metadata?.sourceAccount || "Content-Ops",
          url: task.metadata?.url || "",
          publishedDate: new Date().toISOString(),
          featured: false,
          views: 0,
        };

        // 调用 BitFinance API
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };

        if (authToken) {
          headers["Authorization"] = `Bearer ${authToken}`;
        }

        const response = await fetch(`${apiUrl}/api/web3-news`, {
          method: "POST",
          headers,
          body: JSON.stringify(publishData),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`BitFinance API error (${response.status}): ${errorText}`);
        }

        const responseData = await response.json();

        result.status = "success";
        result.remoteId = responseData.data?.id || task.contentId;
        result.publishedAt = new Date().toISOString();

        return result;
      } catch (error) {
        result.status = "failed";
        result.errorMessage = error instanceof Error ? error.message : String(error);
        return result;
      }
    },
  };
};

/**
 * 从文本中提取标题（第一行或前100字符）
 */
function extractTitle(text: string): string {
  const firstLine = text.split("\n")[0].trim();
  if (firstLine.length > 0 && firstLine.length <= 200) {
    return firstLine;
  }
  return text.substring(0, 100).trim() + "...";
}

/**
 * 从文本中提取摘要（前300字符）
 */
function extractSummary(text: string): string {
  // 移除 Markdown 标题标记
  const cleanText = text.replace(/^#+\s*/gm, "").trim();

  // 取前300字符
  if (cleanText.length <= 300) {
    return cleanText;
  }

  return cleanText.substring(0, 300).trim() + "...";
}
