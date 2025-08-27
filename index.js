import 'dotenv/config';
import { ethers } from 'ethers';
import { sendWithRetry, estimateGasWithLogging } from './utils.js';

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

console.log("=== 钱包信息 ===");
console.log("Address:", wallet.address);

async function signDemo() {
    console.log("\n--- 阶段 1：签名 & 验证 ---");
    const message = "Hello, ethers!";
    const signature = await wallet.signMessage(message);
    console.log("Signature:", signature);

    const signerAddress = ethers.verifyMessage(message, signature);
    console.log("Signer Address:", signerAddress);
}

function hashDemo() {
    console.log("\n--- 阶段 2：哈希函数 ---");
    const data = "Hello, Ethereum!";
    const hash = ethers.keccak256(ethers.toUtf8Bytes(data));
    console.log("Hash:", hash);

    const hash2 = ethers.keccak256(ethers.toUtf8Bytes(data + "X"));
    console.log("Hash2 (改动后):", hash2);
}

async function ethTransferDemo() {
    console.log("\n--- 阶段 3：ETH 转账 ---");
    await sendWithRetry(
        () => wallet.sendTransaction({
            to: process.env.RECEIVER_ADDRESS,
            value: ethers.parseEther("0.001")
        }),
        "ETH 转账"
    );
}

async function erc20Demo() {
    console.log("\n--- 阶段 4：ERC20 交互 ---");
    const ERC20_ABI = [
        "function balanceOf(address owner) view returns (uint256)",
        "function transfer(address to, uint256 amount) returns (bool)",
        "event Transfer(address indexed from, address indexed to, uint256 value)"
    ];
    const contract = new ethers.Contract(process.env.ERC20_ADDRESS, ERC20_ABI, wallet);

    const balance = await contract.balanceOf(wallet.address);
    console.log("Token balance:", ethers.formatUnits(balance, 18));

    await sendWithRetry(
        () => contract.transfer(process.env.RECEIVER_ADDRESS, ethers.parseUnits("1", 18)),
        "ERC20 转账"
    );

    contract.on("Transfer", (from, to, value, event) => {
        console.log(`Transfer Event: ${from} → ${to} : ${ethers.formatUnits(value, 18)} tokens`);
    });
}

async function main() {
    try {
        await signDemo();
        hashDemo();
        await ethTransferDemo();
        await erc20Demo();
    } catch (err) {
        console.error("主流程错误:", err.message);
    }
}

main();
