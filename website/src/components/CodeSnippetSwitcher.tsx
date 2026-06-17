import React, { useState } from 'react';
import { Code2, Terminal, Copy, Check } from 'lucide-react';

const snippets = {
  javascript: `const Web3 = require('web3');
const web3 = new Web3('https://rpc.xinfin.network');

const balance = await web3.eth.getBalance('0x...');
console.log(balance);`,
  python: `from web3 import Web3

w3 = Web3(Web3.HTTPProvider('https://rpc.xinfin.network'))
balance = w3.eth.get_balance('0x...')
print(balance)`,
  curl: `curl -X POST https://rpc.xinfin/network \\
  -H "Content-Type: application/json" \\
  -d '{
    "jsonrpc":"2.0",
    "method":"eth_getBalance",
    "params":["0x...","latest"],
    "id":1
  }'`,
  solidity: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract HelloXDC {
    string public message = "Hello XDC";
}`,
};

type Language = keyof typeof snippets;

export function CodeSnippetSwitcher() {
  const [lang, setLang] = useState<Language>('javascript');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(snippets[lang]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border bg-card shadow-[0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold">Code Snippet</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-primary"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="flex border-b border-border">
        {(Object.keys(snippets) as Language[]).map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={`px-4 py-2 text-xs font-medium capitalize transition-colors ${
              lang === l
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="relative bg-[#111111] p-4">
        <pre className="m-0 overflow-x-auto text-xs leading-relaxed text-gray-300">
          <code>{snippets[lang]}</code>
        </pre>
      </div>
    </div>
  );
}

export default CodeSnippetSwitcher;
