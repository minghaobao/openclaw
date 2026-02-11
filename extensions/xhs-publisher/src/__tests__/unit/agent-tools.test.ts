import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createXhsAgentTools } from '../../tools/agent-tools'
import type { XhsConfig } from '../../types'

describe('Agent Tools', () => {
  let tools: any
  const mockConfig: XhsConfig = {
    enabled: true,
    cookiesDir: '/tmp/cookies',
    defaultAccount: undefined,
    headless: true,
    slowMo: 100
  }

  beforeEach(() => {
    tools = createXhsAgentTools(mockConfig)
  })

  it('should create three agent tools', () => {
    expect(tools).toHaveLength(3)
    expect(tools[0].name).toBe('xhs_publish_post')
    expect(tools[1].name).toBe('xhs_check_login')
    expect(tools[2].name).toBe('xhs_list_accounts')
  })

  it('xhs_publish_post tool should have correct schema', () => {
    const publishTool = tools.find((t: any) => t.name === 'xhs_publish_post')
    expect(publishTool.parameters.properties).toHaveProperty('title')
    expect(publishTool.parameters.properties).toHaveProperty('content')
    expect(publishTool.parameters.properties).toHaveProperty('imagePaths')
    expect(publishTool.parameters.required).toContain('title')
    expect(publishTool.parameters.required).toContain('content')
    expect(publishTool.parameters.required).toContain('imagePaths')
  })

  it('xhs_check_login tool should have correct schema', () => {
    const checkTool = tools.find((t: any) => t.name === 'xhs_check_login')
    expect(checkTool.parameters.properties).toHaveProperty('account')
    expect(checkTool.parameters.required).toEqual([])
  })

  it('xhs_list_accounts tool should have correct schema', () => {
    const listTool = tools.find((t: any) => t.name === 'xhs_list_accounts')
    expect(listTool.parameters.properties).toEqual({})
  })

  it('xhs_publish_post tool should be callable', async () => {
    const publishTool = tools.find((t: any) => t.name === 'xhs_publish_post')
    expect(typeof publishTool.execute).toBe('function')
  })

  it('xhs_check_login tool should be callable', async () => {
    const checkTool = tools.find((t: any) => t.name === 'xhs_check_login')
    expect(typeof checkTool.execute).toBe('function')
  })

  it('xhs_list_accounts tool should be callable', async () => {
    const listTool = tools.find((t: any) => t.name === 'xhs_list_accounts')
    expect(typeof listTool.execute).toBe('function')
  })
})
