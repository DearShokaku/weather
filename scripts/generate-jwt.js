import { SignJWT } from 'jose';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadPrivateKey() {
  const privateKeyPath = path.join(__dirname, '../keys/ed25519-private.pem');
  
  if (!fs.existsSync(privateKeyPath)) {
    throw new Error('私钥文件不存在，请先运行 npm run generate-keys 生成密钥对');
  }
  
  const privateKeyPem = fs.readFileSync(privateKeyPath, 'utf8');
  return crypto.createPrivateKey(privateKeyPem);
}

export async function generateJWT(kid, sub) {
  const privateKey = loadPrivateKey();
  
  const now = Math.floor(Date.now() / 1000);
  const iat = now - 30;
  const exp = iat + 900;
  
  const jwt = await new SignJWT({})
    .setProtectedHeader({ alg: 'EdDSA', kid })
    .setIssuedAt(iat)
    .setExpirationTime(exp)
    .setSubject(sub)
    .sign(privateKey);
  
  return jwt;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('使用方法: node scripts/generate-jwt.js <kid> <sub>');
    console.log('');
    console.log('参数说明:');
    console.log('  kid: 凭据ID，在和风天气控制台-项目管理-凭据中查看');
    console.log('  sub: 项目ID，在和风天气控制台-项目管理中查看');
    console.log('');
    console.log('示例:');
    console.log('  node scripts/generate-jwt.js ABCDE12345 MY_PROJECT_ID');
    console.log('');
    process.exit(1);
  }
  
  const [kid, sub] = args;
  
  generateJWT(kid, sub)
    .then((jwt) => {
      console.log('');
      console.log('========== JWT Token 生成成功 ==========');
      console.log('');
      console.log('Token:');
      console.log(jwt);
      console.log('');
      console.log('========== 使用说明 ==========');
      console.log('');
      console.log('方式1: 在浏览器控制台中执行以下代码:');
      console.log(`  setCustomJWT('${jwt}');`);
      console.log('');
      console.log('方式2: 在代码中调用:');
      console.log(`  import { setCustomJWT } from './services/weatherService';`);
      console.log(`  setCustomJWT('${jwt}');`);
      console.log('');
      console.log('注意: 此Token有效期为15分钟，请在过期前重新生成');
      console.log('');
    })
    .catch((error) => {
      console.error('生成JWT失败:', error.message);
      process.exit(1);
    });
}

export default { generateJWT };
