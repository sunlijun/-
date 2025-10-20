#!/usr/bin/env node

/**
 * Cursor 浏览器打开脚本 - Node.js 版本
 * 支持跨平台打开浏览器并检查服务器状态
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

// 配置
const config = {
  url: process.env.DEV_URL || 'http://localhost:3000',
  port: process.env.DEV_PORT || 3000,
  timeout: 5000
};

/**
 * 检查端口是否被占用
 */
async function checkPort(port) {
  try {
    const { stdout } = await execAsync(`lsof -i :${port}`, { timeout: config.timeout });
    return stdout.trim().length > 0;
  } catch (error) {
    // lsof 命令不存在或端口未被占用
    return false;
  }
}

/**
 * 检查 URL 是否可访问
 */
async function checkUrl(url) {
  try {
    const { stdout } = await execAsync(`curl -s -o /dev/null -w "%{http_code}" ${url}`, { timeout: config.timeout });
    const statusCode = parseInt(stdout.trim());
    return statusCode >= 200 && statusCode < 400;
  } catch (error) {
    return false;
  }
}

/**
 * 跨平台打开浏览器
 */
async function openBrowser(url) {
  const platform = process.platform;
  let command;

  switch (platform) {
    case 'darwin':
      command = `open "${url}"`;
      break;
    case 'win32':
      command = `start "${url}"`;
      break;
    case 'linux':
      // 尝试多个 Linux 浏览器
      const browsers = ['xdg-open', 'google-chrome', 'chromium-browser', 'firefox'];
      for (const browser of browsers) {
        try {
          await execAsync(`which ${browser}`);
          command = `${browser} "${url}"`;
          break;
        } catch (error) {
          continue;
        }
      }
      if (!command) {
        throw new Error('未找到可用的浏览器');
      }
      break;
    default:
      throw new Error(`不支持的操作系统: ${platform}`);
  }

  try {
    await execAsync(command);
    return true;
  } catch (error) {
    throw new Error(`打开浏览器失败: ${error.message}`);
  }
}

/**
 * 主函数
 */
async function main() {
  console.log('🚀 正在打开项目代码...');
  console.log(`📍 URL: ${config.url}`);
  console.log(`🔍 检查端口: ${config.port}`);

  try {
    // 检查端口是否被占用
    const portInUse = await checkPort(config.port);
    if (!portInUse) {
      console.log('❌ 开发服务器未运行');
      console.log('💡 提示：请先运行以下命令之一启动开发服务器：');
      console.log('   - npm start');
      console.log('   - npm run dev');
      console.log('   - yarn start');
      console.log('   - yarn dev');
      process.exit(1);
    }

    console.log('✅ 端口正在使用中');

    // 检查 URL 是否可访问
    console.log('🔍 检查服务器响应...');
    const urlAccessible = await checkUrl(config.url);
    if (!urlAccessible) {
      console.log('⚠️  服务器可能未完全启动，但仍尝试打开浏览器...');
    } else {
      console.log('✅ 服务器响应正常');
    }

    // 打开浏览器
    await openBrowser(config.url);
    console.log('✅ 浏览器已打开！');

  } catch (error) {
    console.error('❌ 错误:', error.message);
    process.exit(1);
  }
}

// 处理未捕获的异常
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ 未处理的 Promise 拒绝:', reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('❌ 未捕获的异常:', error.message);
  process.exit(1);
});

// 运行主函数
if (require.main === module) {
  main();
}

module.exports = { checkPort, checkUrl, openBrowser };