/**
 * Markdown 预处理工具：在交给 marked 之前修正 Obsidian 更宽松、marked 更严格的差异。
 */

/** 判断一行是否像 GFM 表格行（含表头分隔行） */
export const isGfmTableLine = (line: string) => {
	const trimmed = line.trim();
	if (!trimmed || !trimmed.includes("|")) {
		return false;
	}
	// 分隔行：| --- | :---: | --- |
	if (/^\|?[\t ]*:?-+:?[\t ]*(\|[\t ]*:?-+:?[\t ]*)+\|?$/.test(trimmed)) {
		return true;
	}
	// 普通单元格行：至少两个单元格
	const cells = trimmed
		.replace(/^\|/, "")
		.replace(/\|$/, "")
		.split("|");
	return cells.length >= 2;
};

const isTableSeparatorLine = (line: string) =>
	/^\|?[\t ]*:?-+:?[\t ]*(\|[\t ]*:?-+:?[\t ]*)+\|?$/.test(line.trim());

/**
 * Obsidian 对表格中间的空行更宽松，marked 会在空行处截断表格。
 * 这里去掉表格块内部空行，并保证表格前后各有一个空行，避免被并入段落。
 */
export const normalizeGfmTables = (content: string) => {
	const lines = content.split(/\r?\n/);
	const result: string[] = [];
	let i = 0;
	while (i < lines.length) {
		const line = lines[i];
		const next = i + 1 < lines.length ? lines[i + 1] : "";
		// 识别「表头 + 分隔行」开头的表格
		if (isGfmTableLine(line) && isTableSeparatorLine(next)) {
			// 表格前补空行，避免紧贴段落时解析失败
			if (result.length && result[result.length - 1].trim() !== "") {
				result.push("");
			}
			result.push(line);
			result.push(next);
			i += 2;
			while (i < lines.length) {
				const row = lines[i];
				if (!row.trim()) {
					// 吞掉表格内部空行；若后面仍是表格行则继续，否则结束表格
					let j = i + 1;
					while (j < lines.length && !lines[j].trim()) {
						j += 1;
					}
					if (j < lines.length && isGfmTableLine(lines[j])) {
						i = j;
						continue;
					}
					break;
				}
				if (!isGfmTableLine(row)) {
					break;
				}
				result.push(row);
				i += 1;
			}
			// 表格后补空行，与后续正文分开
			if (i < lines.length && lines[i].trim() !== "") {
				result.push("");
			}
			continue;
		}
		result.push(line);
		i += 1;
	}
	return result.join("\n");
};
