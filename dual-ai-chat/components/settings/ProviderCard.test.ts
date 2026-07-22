import { describe, expect, it, vi } from 'vitest';
import { createProviderCardClickHandler } from './ProviderCard';

type ProviderCardClickEvent = Parameters<ReturnType<typeof createProviderCardClickHandler>>[0];

const createProviderCardClickEvent = (closest: () => unknown): ProviderCardClickEvent => ({
  target: Object.assign(new EventTarget(), { closest }),
});

describe('createProviderCardClickHandler', () => {
  it('toggles the provider card when the card body is clicked', () => {
    const onToggle = vi.fn();
    const event = createProviderCardClickEvent(() => null);

    createProviderCardClickHandler(onToggle)(event);

    expect(onToggle).toHaveBeenCalledOnce();
  });

  it('does not toggle the provider card when the nested switch handles the click', () => {
    const onToggle = vi.fn();
    const event = createProviderCardClickEvent(() => ({ tagName: 'LABEL' }));

    createProviderCardClickHandler(onToggle)(event);

    expect(onToggle).not.toHaveBeenCalled();
  });

  it('does not toggle the provider card while disabled', () => {
    const onToggle = vi.fn();
    const event = createProviderCardClickEvent(() => null);

    createProviderCardClickHandler(onToggle, true)(event);

    expect(onToggle).not.toHaveBeenCalled();
  });
});
