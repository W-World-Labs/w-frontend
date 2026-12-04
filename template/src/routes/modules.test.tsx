import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { PreferencesProvider } from '../lib/PreferencesContext';
import { ProductModulesPage } from './modules';

function renderModules() {
  return render(
    <PreferencesProvider>
      <ProductModulesPage />
    </PreferencesProvider>,
  );
}

describe('ProductModulesPage', () => {
  it('switches across all 6 product modules and executes interactive flows', async () => {
    const user = userEvent.setup();
    renderModules();

    // 01 AI Copilot: send a prompt
    const promptInput = screen.getByLabelText(/输入指令|Prompt input/);
    await user.type(promptInput, 'Check health');
    await user.click(screen.getByRole('button', { name: /发送|Send/ }));
    expect(screen.getByText('Check health')).toBeInTheDocument();

    // 02 Split Inbox: switch & filter
    await user.click(
      screen.getByRole('button', { name: /三栏收件箱|Split Inbox/ }),
    );
    await user.click(screen.getByRole('button', { name: /星标|Starred/ }));
    expect(screen.getByText('ops@w-world.dev')).toBeInTheDocument();

    // 03 Sprint Kanban: add a task
    await user.click(
      screen.getByRole('button', { name: /迭代看板|Sprint Kanban/ }),
    );
    await user.type(
      screen.getByLabelText(/新建任务标题|New task title/),
      'Ship v2',
    );
    await user.click(screen.getByRole('button', { name: /添加|Add/ }));
    expect(screen.getByText('Ship v2')).toBeInTheDocument();

    // 04 Billing: toggle cycle and select plan
    await user.click(
      screen.getByRole('button', { name: /套餐与用量|Billing & Usage/ }),
    );
    await user.click(screen.getByRole('button', { name: /按月|Monthly/ }));
    expect(screen.getByText('$49')).toBeInTheDocument();

    // 05 Media Studio: switch export format
    await user.click(
      screen.getByRole('button', { name: /媒体处理台|Media Studio/ }),
    );
    await user.click(screen.getByRole('button', { name: 'WebP' }));
    expect(screen.getByRole('button', { name: /WebP/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // 06 Auth & Command Palette: run command
    await user.click(
      screen.getByRole('button', { name: /登录与 ⌘K|Auth & ⌘K/ }),
    );
    await user.click(
      screen.getByRole('button', {
        name: /触发生产环境部署|Trigger production deploy/,
      }),
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
