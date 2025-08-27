好的，我帮你整理一份 **完整的以太坊 + ethers.js 学习手册 Markdown 版本**，每个知识点都有对应的实验示例和练习建议，可直接用作自学手册。

---

# 🪙 以太坊核心概念 + ethers.js 实战学习手册

---

## 目录

1. [账户与签名](#模块-1账户与签名)
2. [哈希函数](#模块-2哈希函数)
3. [交易构造与广播](#模块-3交易构造与广播)
4. [Gas 与交易费用](#模块-4gas-与交易费用)
5. [智能合约交互](#模块-5智能合约交互)
6. [交易安全与重试机制](#模块-6交易安全与重试机制)
7. [综合实验](#模块-7综合实验)

---

## 模块 1️⃣ 账户与签名

**知识点**

* 私钥、助记词、地址生成
* ECDSA 签名机制
* 不可否认性（签名保证消息来源）

**实验示例**

```js
import { ethers } from 'ethers';

// 生成钱包
const wallet = ethers.Wallet.createRandom();
console.log(wallet.address, wallet.mnemonic.phrase);

// 消息签名
const msg = "Hello Ethereum!";
const sig = await wallet.signMessage(msg);
console.log(sig);

// 验证签名
const signer = ethers.verifyMessage(msg, sig);
console.log(signer);
```

**练习建议**

* 用助记词恢复钱包
* 修改消息再验证签名，观察验证失败

---

## 模块 2️⃣ 哈希函数

**知识点**

* keccak256 哈希函数
* 数据微小变化导致输出完全不同
* 区块哈希、交易哈希原理

**实验示例**

```js
import { ethers } from 'ethers';

const data = "Hello Ethereum";
console.log(ethers.keccak256(ethers.toUtf8Bytes(data)));
console.log(ethers.keccak256(ethers.toUtf8Bytes(data + "X")));
```

**练习建议**

* 尝试不同数据类型生成哈希（字符串、数字、数组）
* 模拟 Solidity `keccak256(abi.encodePacked(...))`

---

## 模块 3️⃣ 交易构造与广播

**知识点**

* 交易结构：nonce、to、value、gas、data
* 交易签名、广播、区块确认
* 交易池（mempool）概念

**实验示例**

```js
const tx = await wallet.sendTransaction({
  to: "<地址>",
  value: ethers.parseEther("0.001")
});
console.log(tx.hash);
const receipt = await tx.wait();
console.log(receipt.blockNumber);
```

**练习建议**

* 发多笔交易，观察 nonce 变化
* 修改金额、收款地址，观察交易 hash
* 监听 pending 状态，理解交易流转

---

## 模块 4️⃣ Gas 与交易费用

**知识点**

* Gas limit、Gas price、Fee 计算
* 优先级、交易失败原因
* Gas 估算与自动重试机制

**实验示例**

```js
const gasEstimate = await wallet.estimateGas({
  to: "<地址>",
  value: ethers.parseEther("0.001")
});
console.log(gasEstimate.toString());
```

**练习建议**

* 故意设置低 gas fee，观察交易挂起或失败
* 结合重试机制，理解自动广播

---

## 模块 5️⃣ 智能合约交互

**知识点**

* ABI + 合约地址
* read/pure 方法（查询状态）
* write 方法（发交易改变状态）
* 事件机制（Event / Log / indexed）

**实验示例**

```js
const ERC20_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint256 value)"
];
const contract = new ethers.Contract("<ERC20地址>", ERC20_ABI, wallet);

// 查询余额
const balance = await contract.balanceOf(wallet.address);

// 转账
const tx = await contract.transfer("<接收地址>", ethers.parseUnits("1", 18));
await tx.wait();

// 监听事件
contract.on("Transfer", (from, to, value) => {
  console.log(`${from} → ${to} : ${ethers.formatUnits(value, 18)} tokens`);
});
```

**练习建议**

* 在 Testnet 上发 ERC20 token 转账
* 监听事件，观察 log 数据结构
* 尝试转账失败场景，理解 revert 与异常

---

## 模块 6️⃣ 交易安全与重试机制

**知识点**

* 私钥安全（不要写死代码）
* 测试网络优先
* 自动重试交易，处理网络延迟 / Gas 不足

**实验示例（参考 sendWithRetry）**

```js
await sendWithRetry(
  () => contract.transfer("<地址>", ethers.parseUnits("1", 18)),
  "ERC20 转账"
);
```

**练习建议**

* 故意设置低 Gas 或错误收款地址，观察重试机制
* 理解交易失败原因和安全处理方式

---

## 模块 7️⃣ 综合实验

1. 生成钱包 → 签名消息 → 验证签名
2. 计算交易哈希
3. 发一笔 ETH → 等待确认 → 监听 pending 状态
4. 读取 ERC20 余额 → 转账 → 监听事件
5. 故意失败交易 → 自动重试

> 通过这个综合实验，你可以完整理解以太坊交易的生命周期和安全逻辑。

---


