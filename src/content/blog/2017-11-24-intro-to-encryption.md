---
title: "浅谈加密"
description: "系统梳理对称加密（AES / DES）、非对称加密（RSA / OpenSSL）、哈希函数（MD5 / SHA / HMAC）、数字签名以及 iOS 平台的 CommonCrypto 与 Security.framework 实践。"
pubDate: 2017-11-24
tags: ["加密", "iOS", "Security", "AES", "RSA", "OpenSSL"]
category: "iOS 安全"
migratedFrom: "lq9869.github.io"
---

> 本文迁移自 2017 年旧博客 [`lq9869.github.io`](https://github.com/maxluqing/lq9869.github.io)，配套示例代码见 GitHub 仓库 [`QTEncryptDemo`](https://github.com/maxluqing/QTEncryptDemo)。

## 什么是加密？

> [数据加密](https://baike.baidu.com/item/%E5%8A%A0%E5%AF%86%E7%AE%97%E6%B3%95)的基本过程就是对原来为明文的文件或数据按某种算法进行处理，使其成为不可读的一段代码，通常称为“密文”，使其只能在输入相应的密钥之后才能显示出本来内容，通过这样的途径来达到保护数据不被非法人窃取、阅读的目的。该过程的逆过程为解密，即将该编码信息转化为其原来数据的过程。

## 分类

计算机安全中使用的加密主要有：

- `对称加密`（DES、3DES、DESX、Blowfish、IDEA、RC4、RC5、RC6 和 AES）
- `非对称式加密`（RSA、ECC（移动设备用）、Diffie-Hellman、El Gamal、椭圆曲线、DSA（数字签名用））
- `“哈希函数”`（本质上说不是加密算法，因为无法解密，准确来说是一种摘要/签名基础算法）

### 1. 密钥

在密码学中，`密钥`（key，又常称金钥）是指某个用来完成加密、解密、完整性验证等密码学应用的秘密信息。

### 2. 对称加密

即信息的发送方和接收方使用同一个密钥去加密和解密数据。它的最大优势是加/解密速度快，适合于对大数据量进行加密，但密钥管理困难。常见的对称加密算法有：`DES 算法、3DES 算法、TDEA 算法、Blowfish 算法、RC5 算法、IDEA 算法以及普及最广的 AES 算法`。

#### 2.1 存在的问题

- `密钥难于管理`：假设两个用户需要使用对称加密方法交换数据，若企业内用户有 n 个，两两通信的密钥分发将成为噩梦；对称加密的安全性高度依赖密钥保密。
- `无法解决消息确认的问题`：不能实现数字签名。
- `通信双方密钥交换问题`。

#### 2.2 具体实现（AES 与 iOS CommonCrypto）

在以上对称算法中，早期使用较多的 DES 已被安全性更高的 `AES（Advanced Encryption Standard）` 算法所替代。

AES 支持三种长度的密钥：128 位、192 位、256 位。平时所说的 AES128、AES192、AES256 就是指不同密钥长度的使用。从安全性来看 AES256 最高，从性能来看 AES128 最快，本质在于加密处理轮数不同。

在 iOS 中可以使用 `CommonCrypto.framework` 进行 AES 加密和解密（具体实例可见 [`QTEncryptDemo`](https://github.com/maxluqing/QTEncryptDemo)）：

```objc
CCCryptorStatus CCCrypt(
    CCOperation op,         /* kCCEncrypt, etc. 加密或者解密 */
    CCAlgorithm alg,        /* kCCAlgorithmAES128, etc. 具体算法 AES、DES... */
    CCOptions options,      /* kCCOptionPKCS7Padding, etc. 填充方式与 ECB/CBC(默认) */
    const void *key,
    size_t keyLength,
    const void *iv,         /* optional initialization vector 初始向量 */
    const void *dataIn,     /* optional per op and alg */
    size_t dataInLength,
    void *dataOut,          /* data RETURNED here */
    size_t dataOutAvailable,
    size_t *dataOutMoved)
    __OSX_AVAILABLE_STARTING(__MAC_10_4, __IPHONE_2_0);
```

- **填充方式（Padding）**：
  AES 将明文拆分为独立的 128-bit 明文块分别加密。如果最后一块不足 128-bit，就需要进行填充：
  - `kCCOptionPKCS7Padding`：iOS `CCOptions` 提供的填充方式，兼容 `PKCS5Padding`。
  - `PKCS5Padding`：若明文块少于 16 字节，在末尾补足缺少的字节数，且每个补位字节的值等于缺少的字节数。例如缺少 6 个字节则补 6 个 `0x06`。
  - `ISO10126Padding`：不足 16 字节时，最后一个字节记录缺少的字节数，其余补位填充随机数。

- **AES 工作模式（iOS 常用两种）**：
  - `ECB（Electronic Codebook）`：每个明文块独立加密。优点是简单、可并行；缺点是相同明文块会产生相同密文块，安全性较弱。
  - `CBC（Cipher Block Chaining）`：引入初始向量 `IV（Initialization Vector）`，类似“加盐”。首个明文块与 IV 异或，后续每个明文块与前一个密文块异或后再加密，安全性更高，但无法并行计算。

---

## 3. 非对称加密

加密和解密使用不同的钥匙：公开的称为**公钥**，保密的称为**私钥**。发送方用公钥加密，接收方用私钥解密。非对称加密计算开销较大，但非常灵活，常用于数字签名和密钥交换。

> 非对称加密通常用于建立共享通信信道。由于计算昂贵，通信双方一般先用非对称加密交换对称密钥，再使用更快的对称加密算法传输实际业务数据。

常见的非对称算法有：`RSA`、`ECC（移动设备常用）`、`Diffie-Hellman`、`El Gamal`、`DSA（数字签名）`。

### 3.1 加密过程（Alice 与 Bob）

1. Alice 生成一对密钥：保密的私钥与公开的公钥；
2. Alice 将公钥发送给 Bob（私钥无法由公钥推导）；
3. Alice 可用私钥对消息签名，Bob 用 Alice 的公钥验证，确保消息确实来自 Alice；
4. Bob 用 Alice 的公钥加密消息发送给 Alice，只有持有私钥的 Alice 才能解密。

*中间人风险*：如果 Eve 偷偷将 Bob 电脑里保存的 Alice 公钥替换成自己的公钥，Eve 就可以冒充 Alice。这也是数字证书和 CA 信任链存在的原因。

### 3.2 存在的问题

- 公钥对外公开，仅用公钥加密无法证明发送方身份（需配合数字签名）；
- 私钥加密（签名）的内容，任何持有公钥的人都能解开；
- 运算速度慢，不适合大流量通信。

### 3.3 具体实现（RSA、Security.framework 与 OpenSSL）

在 iOS 中可以使用 `<Security/Security.h>` 实现 RSA 加解密：

```objc
// 生成公钥和私钥
OSStatus SecKeyGeneratePair(
    CFDictionaryRef parameters,
    SecKeyRef * _Nullable CF_RETURNS_RETAINED publicKey,
    SecKeyRef * _Nullable CF_RETURNS_RETAINED privateKey
) __OSX_AVAILABLE_STARTING(__MAC_10_7, __IPHONE_2_0);

// 加密
OSStatus SecKeyEncrypt(
    SecKeyRef       key,
    SecPadding      padding,
    const uint8_t   *plainText,
    size_t          plainTextLen,
    uint8_t         *cipherText,
    size_t          *cipherTextLen
) __OSX_AVAILABLE_STARTING(__MAC_10_7, __IPHONE_2_0);

// 解密
OSStatus SecKeyDecrypt(
    SecKeyRef       key,                /* Private key */
    SecPadding      padding,            /* kSecPaddingNone / PKCS1 / OAEP */
    const uint8_t   *cipherText,
    size_t          cipherTextLen,
    uint8_t         *plainText,
    size_t          *plainTextLen
) __OSX_AVAILABLE_STARTING(__MAC_10_7, __IPHONE_2_0);
```

如果服务端下发的是 PEM 格式公钥文件（Base64 编码的裸公钥字符串），而非标准的 `.cer` / `.crt` 证书：

```text
-----BEGIN PUBLIC KEY-----
MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDNiCH4fHkohPMNqQJPGZZKZc39
4AFNAf6ddAFOQ5nFXAjrDQYKsZV90bsnFLftOA0mFapuu8xKH5d0C60lphnYPBh0
LwwOJEByrbXk4QxjTIXIYmvHTyvcL4YhG02YyYmdJ4MIdjvRaSvyBscpAUciN0RN
YkFjT6X2H59jZ4MriQIDAQAB
-----END PUBLIC KEY-----
```

早期使用 `Security.framework` 直接读取不够方便，此时可以借助静态链接的 **OpenSSL** API 读取 PEM 密钥：

```objc
// 从接口请求公钥，并保存到沙盒
NSString *docDir = [NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES) lastObject];
NSString *filePath = [docDir stringByAppendingPathComponent:@"public_key.pem"];
[key writeToFile:filePath atomically:YES encoding:NSUTF8StringEncoding error:NULL];

// 使用 OpenSSL 读取密钥
- (BOOL)importRSAKeyWithType:(KeyType)type {
    FILE *file;
    NSString *keyName = type == KeyTypePublic ? @"public_key" : @"private_key";
    NSString *docDir = [NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES) lastObject];
    NSString *keyPath = [docDir stringByAppendingPathComponent:[NSString stringWithFormat:@"%@.pem", keyName]];

    file = fopen([keyPath UTF8String], "rb");
    if (NULL != file) {
        if (type == KeyTypePublic) {
            _rsa = PEM_read_RSA_PUBKEY(file, NULL, NULL, NULL);
            assert(_rsa != NULL);
        } else {
            _rsa = PEM_read_RSAPrivateKey(file, NULL, NULL, NULL);
            assert(_rsa != NULL);
        }
        fclose(file);
        return (_rsa != NULL);
    }
    return NO;
}
```

在 macOS 上使用 OpenSSL 生成密钥对的常用命令：

```bash
# 生成 1024 位 RSA 私钥（生产环境建议 2048 位及以上）
openssl genrsa -out rsa_private_key.pem 1024

# 导出公钥
openssl rsa -in rsa_private_key.pem -out rsa_public_key.pem -pubout

# 转换为 PKCS8 格式私钥
openssl pkcs8 -topk8 -in rsa_private_key.pem -out pkcs8_rsa_private_key.pem -nocrypt
```

---

## 4. 哈希函数

哈希函数（散列函数）能将任意长度的输入映射为固定长度的消息摘要，且过程不可逆。常见算法包括：`CRC 系列`、`MD 系列`、`SHA 系列`、`HMAC 系列`等。

以 iOS 开发中曾常见的 `MD5` 为例，其核心特性包括：

- **压缩性**：任意长度输入均输出 128-bit 摘要；
- **容易计算**：正向计算开销低；
- **抗修改性**：原数据修改哪怕 1 字节，摘要也会发生显著变化；
- **抗碰撞性**：寻找两个产生相同摘要的不同输入极其困难（注意：MD5 与 SHA-1 现已在密码学上被攻破，新项目应使用 SHA-256 及以上算法）。

在 iOS 中导入 `CommonCrypto/CommonDigest.h` 即可计算 MD5 / SHA 摘要。

- **SHA 系列**：包括 `SHA-1`（160-bit）、`SHA-2`（SHA-224 / SHA-256 / SHA-384 / SHA-512）以及 `SHA-3`。不同版本用于在安全性、性能与存储空间之间权衡。
- **HMAC**：将密钥与哈希算法结合（如 `HMAC-SHA256`），用于同时验证消息完整性与发送者身份。

---

## 5. 数字签名与数字证书

数字签名可以理解为**摘要算法 + 非对称加密**的综合应用：先对原文计算摘要，再用发送者私钥对摘要签名；接收方用公钥解开签名并与自己计算的原文摘要比对，即可验证消息未被篡改且来源可信。

延伸阅读：[数字签名是什么？—— 阮一峰](http://www.ruanyifeng.com/blog/2011/08/what_is_a_digital_signature.html)

---

## 其他补充：接口鉴权与 Base64

### App 登录与接口安全

RESTful 接口通常是无状态的，常见做法是登录后下发 `token`，客户端在后续请求中携带该 `token`。为避免中间人劫持，实践中常见两种加固方案：

1. **全链路 HTTPS（TLS）**：通过加密与证书校验防止监听和篡改；
2. **接口参数签名**：结合客户端密钥与所有请求参数生成签名值随请求上送，由服务端校验防篡改。

### Base64 编码

Base64 **并不是加密算法**，而是一种将二进制数据表示为 64 个基础 ASCII 字符（`a-z`、`A-Z`、`0-9`、`+`、`/`，加上补位符 `=`）的编码方式，便于在文本协议中安全传输。

延伸阅读：[Base64 笔记 —— 阮一峰](http://www.ruanyifeng.com/blog/2008/06/base64.html)
