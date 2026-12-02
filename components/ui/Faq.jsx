'use client';

import { Accordion } from 'radix-ui';
import { IconPlus } from '@/components/Icons';

export default function Faq({ items }) {
  return (
    <Accordion.Root type="single" collapsible className="acc">
      {items.map(([q, a]) => (
        <Accordion.Item key={q} value={q} className="acc-item">
          <Accordion.Header asChild>
            <h3>
              <Accordion.Trigger className="acc-trigger">
                {q}
                <IconPlus size={20} aria-hidden />
              </Accordion.Trigger>
            </h3>
          </Accordion.Header>
          <Accordion.Content className="acc-content">
            <p>{a}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
