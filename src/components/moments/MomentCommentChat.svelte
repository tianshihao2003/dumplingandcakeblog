<script lang="ts">
import { X } from "lucide-svelte";
import { onMount } from "svelte";
import CommentSection from "@/components/comment/CommentSection.svelte";
import type { MomentQuote } from "@/types/moment-chat";
import { buildMomentBody } from "@/utils/moment-chat";

let visible = $state(false);
let quote = $state<MomentQuote | null>(null);
let previousBodyOverflow = "";

const quotePrefix = $derived(quote ? buildMomentBody(quote, "") : "");

function formatQuoteDate(value: string): string {
	const d = new Date(value);
	if (Number.isNaN(d.getTime())) return value.slice(0, 10);
	return d.toISOString().slice(0, 10);
}

function lockScroll(): void {
	previousBodyOverflow = document.body.style.overflow;
	document.body.style.overflow = "hidden";
}

function unlockScroll(): void {
	document.body.style.overflow = previousBodyOverflow;
}

function openModal(id: string, published: string, excerpt: string): void {
	quote = { id, published, excerpt };
	if (!visible) lockScroll();
	visible = true;
}

function closeModal(): void {
	visible = false;
	unlockScroll();
}

function handleKeydown(event: KeyboardEvent): void {
	if (event.key === "Escape" && visible) closeModal();
}

onMount(() => {
	const w = window as unknown as {
		__momentComment?: {
			open: (id: string, published: string, excerpt: string) => void;
			close: () => void;
		};
	};
	const api = { open: openModal, close: closeModal };
	if (!w.__momentComment) w.__momentComment = api;
	else {
		w.__momentComment.open = openModal;
		w.__momentComment.close = closeModal;
	}

	return () => {
		if (visible) unlockScroll();
	};
});
</script>

<svelte:window onkeydown={handleKeydown} />

{#if visible}
	<div class="moment-comment-modal">
		<button
			class="moment-comment-modal__overlay"
			type="button"
			onclick={closeModal}
			aria-label="关闭动态评论"
		></button>
		<div
			class="moment-comment-modal__panel"
			role="dialog"
			aria-modal="true"
			aria-label="动态评论"
		>
			<header class="moment-comment-modal__header">
				<div class="moment-comment-modal__title">
					<strong>动态评论</strong>
					{#if quote}
						<small>{formatQuoteDate(quote.published)} · {quote.excerpt}</small>
					{/if}
				</div>
				<button
					type="button"
					class="moment-comment-modal__close"
					onclick={closeModal}
					aria-label="关闭"
					title="关闭"
				>
					<X size={18} aria-hidden="true" />
				</button>
			</header>

			{#if quote}
				<div class="moment-comment-modal__quote" role="note">
					<div class="moment-comment-modal__quote-text">
						<span>引用动态 · {formatQuoteDate(quote.published)}</span>
						<small>{quote.excerpt}</small>
					</div>
					<button
						type="button"
						onclick={() => (quote = null)}
						aria-label="取消引用"
						title="取消引用"
					>
						<X size={16} aria-hidden="true" />
					</button>
				</div>
			{/if}

			<div class="moment-comment-modal__body">
				<CommentSection
					path="/moments/"
					contentPrefix={quotePrefix}
					onSent={() => (quote = null)}
				/>
			</div>
		</div>
	</div>
{/if}

<style>
	.moment-comment-modal {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: grid;
		place-items: center;
		padding: 1rem;
	}

	.moment-comment-modal__overlay {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		border: 0;
		background: rgb(0 0 0 / 45%);
		-webkit-backdrop-filter: blur(4px);
		backdrop-filter: blur(4px);
		cursor: default;
	}

	.moment-comment-modal__panel {
		position: relative;
		z-index: 1;
		width: min(calc(55rem + 2.5rem), calc(100vw - 1.5rem));
		max-height: min(90vh, 54rem);
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 1rem 1.25rem 1.25rem;
		border: 1px solid var(--line-divider);
		border-radius: 1.25rem;
		background: var(--page-bg);
		color: var(--deep-text);
		box-shadow: 0 24px 60px -32px rgb(0 0 0 / 45%);
	}

	.moment-comment-modal__header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 0.75rem;
	}

	.moment-comment-modal__title {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: 0.2rem;
	}

	.moment-comment-modal__title strong {
		font-size: 1.125rem;
		font-weight: 700;
		line-height: 1.3;
	}

	.moment-comment-modal__title small {
		overflow: hidden;
		color: var(--content-meta);
		font-size: 0.75rem;
		line-height: 1.5;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.moment-comment-modal__close {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		border: 0;
		border-radius: 0.75rem;
		background: transparent;
		color: var(--content-meta);
		cursor: pointer;
		transition: background-color 160ms ease, color 160ms ease;
	}

	.moment-comment-modal__close:hover,
	.moment-comment-modal__close:focus-visible {
		background: var(--btn-plain-bg-hover);
		color: var(--deep-text);
	}

	.moment-comment-modal__quote {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 0.75rem;
		padding: 0.625rem 0.75rem;
		border: 1px solid var(--line-divider);
		border-radius: 0.75rem;
		background: var(--card-surface);
	}

	.moment-comment-modal__quote-text {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: 0.15rem;
	}

	.moment-comment-modal__quote-text span {
		color: var(--content-meta);
		font-size: 0.75rem;
		font-weight: 600;
	}

	.moment-comment-modal__quote-text small {
		overflow: hidden;
		color: var(--deep-text);
		font-size: 0.8125rem;
		line-height: 1.45;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.moment-comment-modal__quote button {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		padding: 0;
		border: 0;
		border-radius: 0.5rem;
		background: transparent;
		color: var(--content-meta);
		cursor: pointer;
	}

	.moment-comment-modal__quote button:hover,
	.moment-comment-modal__quote button:focus-visible {
		background: var(--btn-plain-bg-hover);
		color: var(--deep-text);
	}

	.moment-comment-modal__body {
		min-width: 0;
	}

	.moment-comment-modal__body :global(.comment-section) {
		margin-top: 0;
		padding-top: 0;
	}

	.moment-comment-modal__body :global(.comment-section::before) {
		display: none;
	}

	@media (max-width: 640px) {
		.moment-comment-modal {
			padding: 0.5rem;
		}

		.moment-comment-modal__panel {
			width: calc(100vw - 1rem);
			max-height: 92vh;
			padding: 0.875rem 0.75rem 1rem;
			border-radius: 1rem;
		}
	}
</style>
