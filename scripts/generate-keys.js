import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 确保keys目录存在
const keysDir = path.join(__dirname, '../keys');
if (!fs.existsSync(keysDir)) {
  fs.mkdirSync(keysDir, { recursive: true });
}

// 生成Ed25519密钥对
const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519', {
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem'
  },
  privateKeyEncoding: {
    type: 'pkcs8',
    format: 'pem'
  }
});

// 保存私钥
const privateKeyPath = path.join(keysDir, 'ed25519-private.pem');
fs.writeFileSync(privateKeyPath, privateKey);
console.log('私钥已保存到:', privateKeyPath);

// 保存公钥
const publicKeyPath = path.join(keysDir, 'ed25519-public.pem');
fs.writeFileSync(publicKeyPath, publicKey);
console.log('公钥已保存到:', publicKeyPath);

// 打印公钥内容（用户需要将此公钥上传到和风天气控制台）
console.log('\n========== 公钥内容（请复制到和风天气控制台）==========');
console.log(publicKey);
console.log('========================================================\n');

console.log('请将上述公钥内容复制到和风天气控制台：');
console.log('1. 登录和风天气控制台 -> 项目管理');
console.log('2. 创建新项目或选择现有项目');
console.log('3. 点击"添加凭据"');
console.log('4. 选择身份认证方式：JSON Web Token');
console.log('5. 粘贴上述公钥内容（包含 -----BEGIN PUBLIC KEY----- 和 -----END PUBLIC KEY-----）');
console.log('6. 点击"保存"');
console.log('7. 保存后，您会获得凭据ID（kid）和项目ID（sub），请记下这些值');
