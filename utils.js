import { ethers } from 'ethers';

export async function sendTransactionWithLogging(txPromise, description) {
    try {
        const tx = await txPromise;
        console.log(`${description} 发起成功，Tx hash: ${tx.hash}`);

        const pendingListener = (pendingTx) => {
            if (pendingTx === tx.hash) {
                console.log(`交易 ${tx.hash} 正在等待确认...`);
            }
        };
        tx.provider.on("pending", pendingListener);

        const receipt = await tx.wait();
        tx.provider.off("pending", pendingListener);
        console.log(`${description} 已确认，区块号: ${receipt.blockNumber}`);
        return receipt;
    } catch (err) {
        console.error(`${description} 失败:`, err.message);
        throw err;
    }
}

export async function estimateGasWithLogging(contractMethod, ...args) {
    try {
        const gas = await contractMethod.estimateGas(...args);
        console.log("Gas 估算:", gas.toString());
        return gas;
    } catch (err) {
        console.error("Gas 估算失败:", err.message);
        return null;
    }
}

export async function sendWithRetry(txFunction, description, retries = 3) {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            console.log(`尝试发送 ${description}, 第 ${attempt} 次`);
            const receipt = await sendTransactionWithLogging(txFunction(), description);
            return receipt;
        } catch (err) {
            console.warn(`${description} 第 ${attempt} 次失败: ${err.message}`);
            if (attempt === retries) {
                console.error(`${description} 已达到最大重试次数`);
                throw err;
            } else {
                console.log("等待 3 秒后重试...");
                await new Promise(res => setTimeout(res, 3000));
            }
        }
    }
}
