/**
 * 简单自测：表格预处理（不依赖 Jest，直接用 node 跑）
 * 运行：npx ts-node src/utils/markdown-normalize.test.ts
 */
import { normalizeGfmTables, isGfmTableLine } from "./markdown-normalize";

function assert(cond: unknown, msg: string) {
	if (!cond) {
		throw new Error(msg);
	}
}

function run() {
	assert(isGfmTableLine("| a | b |"), "header row");
	assert(isGfmTableLine("| --- | --- |"), "separator");
	assert(isGfmTableLine("a | b"), "no outer pipes");
	assert(!isGfmTableLine("plain text"), "plain text");

	const withInnerBlank = `| a | b |
| --- | --- |
| 1 | 2 |

| 3 | 4 |

after`;
	const normalized = normalizeGfmTables(withInnerBlank);
	assert(
		!normalized.includes("| 1 | 2 |\n\n| 3 | 4 |"),
		"inner blank lines should be removed"
	);
	assert(normalized.includes("| 1 | 2 |\n| 3 | 4 |"), "rows stay contiguous");
	assert(normalized.includes("| 3 | 4 |\n\nafter"), "blank after table kept");

	const noBlankAfter = `| a | b |
| --- | --- |
| 1 | 2 |
after`;
	const n2 = normalizeGfmTables(noBlankAfter);
	assert(n2.includes("| 1 | 2 |\n\nafter"), "insert blank after table");

	const tightBefore = `text
| a | b |
| --- | --- |
| 1 | 2 |`;
	const n3 = normalizeGfmTables(tightBefore);
	assert(n3.includes("text\n\n| a | b |"), "insert blank before table");

	console.log("markdown-normalize tests passed");
}

run();
