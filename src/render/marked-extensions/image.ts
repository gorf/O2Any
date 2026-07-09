/**
 * marked extension for handling images
 * 
 * post processing;
 * 
 * 
 */

import { MarkedExtension, Tokens } from "marked";
import { sanitizeHTMLToDom } from "obsidian";
import { serializeChildren } from "../../utils/dom";
import { resolveVaultImageFile } from "../../utils/utils";
import { One2MpMarkedExtension } from "./extension";


export class Image extends One2MpMarkedExtension {
	private resolveImageSrc(src: string): string {
		const raw = src.trim();
		if (!raw) {
			return raw;
		}
		if (/^(https?:|data:)/i.test(raw)) {
			return raw;
		}
		const appPrefix = "app://obsidian.md/";
		let path = raw;
		if (path.startsWith(appPrefix)) {
			path = decodeURIComponent(path.slice(appPrefix.length));
		}
		const file = resolveVaultImageFile(this.plugin.app, path);
		if (file) {
			return this.plugin.app.vault.getResourcePath(file);
		}
		return raw;
	}

	processImage(dom: HTMLDivElement) {

		const imgEls = dom.querySelectorAll('img')
		
		for (let i = 0; i < imgEls.length; i++) {
			const currentImg = imgEls[i]
			
			const classNames = currentImg.getAttribute('class')?.split(' ')
			
			
			if (classNames?.includes('one2mp-avatar-image')) {
				continue
			}
			const src = currentImg.getAttribute('src');
			if (src) {
				currentImg.setAttribute('src', this.resolveImageSrc(src));
			}

			const title = currentImg.getAttribute('title')?.trim() || ''
			const caption = title
			const figureEl = createEl('figure',{cls:'image-with-caption'})
			currentImg.parentNode?.insertBefore(figureEl, currentImg)
			figureEl.appendChild(currentImg)
			if (caption){
				const captionRow = figureEl.createEl('div', { cls:'image-caption-row'})
				captionRow.createEl('div', { cls:'triangle'})
				captionRow.createEl('figcaption', { cls:'image-caption', text: caption })
			}
		}
		return dom
	}
	postprocess(html: string): Promise<string> {

		const dom = sanitizeHTMLToDom(html)
		const tempDiv = createEl('div');
		tempDiv.appendChild(dom);
		this.processImage(tempDiv)
		return Promise.resolve(serializeChildren(tempDiv));
	}

	markedExtension(): MarkedExtension {
		return {
			renderer: {
				image: (token: Tokens.Image) => {
					const src = this.resolveImageSrc(token.href || "");
					const alt = token.text ? `alt="${token.text}"` : `alt=""`;
					const titleAttr = token.title ? ` title="${token.title}"` : "";
					return `<img src="${src}" ${alt}${titleAttr} />`;
				},
			},
			extensions: [],
		}
	}
}
