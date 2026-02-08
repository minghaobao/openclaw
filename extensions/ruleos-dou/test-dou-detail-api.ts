#!/usr/bin/env node
/**
 * 查询 DOU 详情 API
 * 尝试找到创建 DOU 的线索
 */

import { writeFileSync } from 'fs';

const API_BASE = 'https://dou-testnet.ruleos.com';

class Logger {
  section(title: string) {
    console.log('\n' + '═'.repeat(80));
    console.log(`  ${title}`);
    console.log('═'.repeat(80));
  }

  info(message: string) {
    console.log(`  ℹ️  ${message}`);
  }

  success(message: string) {
    console.log(`  ✅ ${message}`);
  }

  error(message: string) {
    console.log(`  ❌ ${message}`);
  }

  data(label: string, value: any) {
    console.log(`     ${label}: ${value}`);
  }
}

const logger = new Logger();

/**
 * 查询组织详情
 */
async function queryOrgDetail(id: number) {
  logger.section(`查询组织详情 - ID: ${id}`);

  const url = `${API_BASE}/api/v1/organization/detail`;

  try {
    // 尝试 POST 方法
    logger.info('尝试 POST 方法...');
    let response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      },
      body: JSON.stringify({ id }),
    });

    if (!response.ok) {
      logger.info('POST 失败，尝试 GET 方法...');

      // 尝试 GET 方法
      response = await fetch(`${url}?id=${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
        },
      });
    }

    const text = await response.text();
    logger.data('状态码', response.status);

    try {
      const data = JSON.parse(text);
      logger.success('响应解析成功');

      // 保存原始响应
      const filename = `org-detail-${id}.json`;
      writeFileSync(filename, JSON.stringify(data, null, 2));
      logger.info(`原始响应已保存: ${filename}`);

      // 分析响应
      logger.section('响应分析');

      if (data.code === 200 && data.data) {
        logger.success('查询成功!');

        const org = data.data;

        logger.info('组织基本信息:');
        if (org.id) logger.data('ID', org.id);
        if (org.name) logger.data('名称', org.name);
        if (org.code) logger.data('代码', org.code);
        if (org.symbol) logger.data('符号', org.symbol);
        if (org.creator) logger.data('创建者', org.creator);
        if (org.createTime) logger.data('创建时间', org.createTime);
        if (org.chainId) logger.data('链 ID', org.chainId);

        logger.info('\n合约地址:');
        if (org.tokenAddress) logger.data('Token', org.tokenAddress);
        if (org.governanceAddress) logger.data('Governance', org.governanceAddress);
        if (org.questAddress) logger.data('Quest', org.questAddress);
        if (org.voteAddress) logger.data('Vote', org.voteAddress);

        // 查找创建相关的字段
        logger.section('查找创建线索');

        const possibleFields = [
          'creator', 'owner', 'deployer',
          'createTx', 'deployTx', 'transactionHash',
          'factory', 'factoryAddress',
          'createMethod', 'deployMethod',
          'createParams', 'deployParams'
        ];

        logger.info('可能包含创建信息的字段:');
        possibleFields.forEach(field => {
          if (org[field]) {
            logger.data(`✓ ${field}`, org[field]);
          }
        });

        return data;
      } else {
        logger.error(`查询失败: ${data.msg || '未知错误'}`);
        logger.data('响应', JSON.stringify(data, null, 2));
      }
    } catch (e) {
      logger.error('响应不是有效的 JSON');
      logger.data('响应内容', text.substring(0, 500));
    }
  } catch (error: any) {
    logger.error('请求失败: ' + error.message);
  }
}

/**
 * 尝试多个 DOU ID
 */
async function testMultipleOrgs() {
  logger.section('🔍 查询多个 DOU 组织详情');

  const testIds = [522, 1, 100, 200, 300];

  for (const id of testIds) {
    await queryOrgDetail(id);

    // 等待一下避免请求过快
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  logger.section('📋 尝试查询 API 列表');

  // 尝试获取组织列表
  try {
    logger.info('查询组织列表...');

    const listUrl = `${API_BASE}/api/v1/organization/list`;

    const response = await fetch(listUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        page: 1,
        size: 10,
        chainId: 801
      }),
    });

    const data = await response.json();

    if (data.code === 200 && data.data) {
      logger.success('列表查询成功!');

      const filename = 'org-list.json';
      writeFileSync(filename, JSON.stringify(data, null, 2));
      logger.info(`列表已保存: ${filename}`);

      if (data.data.items && data.data.items.length > 0) {
        logger.info(`找到 ${data.data.items.length} 个组织`);

        data.data.items.slice(0, 5).forEach((org: any, i: number) => {
          logger.data(`${i + 1}. ${org.name || org.code}`, `ID: ${org.id}`);
        });
      }
    } else {
      logger.error('列表查询失败');
    }
  } catch (error: any) {
    logger.error('列表查询失败: ' + error.message);
  }

  logger.section('🔎 查找其他相关 API');

  const apiEndpoints = [
    '/api/v1/organization/create',
    '/api/v1/organization/deploy',
    '/api/v1/organization/methods',
    '/api/v1/organization/factory',
    '/api/v1/organization/template',
    '/api/doc',
    '/api/swagger',
    '/swagger/index.html',
  ];

  logger.info('尝试访问可能的 API 端点:');

  for (const endpoint of apiEndpoints) {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0',
        },
      });

      logger.data(endpoint, `${response.status} ${response.statusText}`);

      if (response.ok && response.status === 200) {
        const contentType = response.headers.get('content-type');

        if (contentType?.includes('json')) {
          const data = await response.json();
          const filename = `api-${endpoint.replace(/\//g, '-')}.json`;
          writeFileSync(filename, JSON.stringify(data, null, 2));
          logger.success(`发现 API! 已保存: ${filename}`);
        } else if (contentType?.includes('html')) {
          const html = await response.text();
          if (html.length < 10000) {
            const filename = `api-${endpoint.replace(/\//g, '-')}.html`;
            writeFileSync(filename, html);
            logger.success(`发现页面! 已保存: ${filename}`);
          }
        }
      }
    } catch (e) {
      // 忽略错误，继续下一个
    }

    await new Promise(resolve => setTimeout(resolve, 200));
  }
}

async function main() {
  logger.section('🚀 DOU API 文档探索');

  await testMultipleOrgs();

  logger.section('✨ 探索完成');
}

main().catch(console.error);
