import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DashboardShell } from '../../src/layout/DashboardShell';
import { SidebarLayout } from '../../src/layout/SidebarLayout';
import { SingleColumnLayout } from '../../src/layout/SingleColumnLayout';
import { Header } from '../../src/layout/header';
import { InputPanel } from '../../src/layout/InputPanel';
import {
  getPolicyEngineNavItems,
  getPolicyEngineCountrySwitchUrl,
  PolicyEngineFooter,
  PolicyEngineHeader,
  PolicyEngineShell,
} from '../../src/layout';
import { ResultsPanel } from '../../src/layout/ResultsPanel';

describe('DashboardShell', () => {
  it('renders children', () => {
    render(<DashboardShell data-testid="shell">Hello</DashboardShell>);
    expect(screen.getByTestId('shell')).toHaveTextContent('Hello');
  });
});

describe('SidebarLayout', () => {
  it('renders sidebar and content', () => {
    render(
      <SidebarLayout sidebar={<div>Sidebar</div>}>
        <div>Content</div>
      </SidebarLayout>,
    );
    expect(screen.getByText('Sidebar')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});

describe('SingleColumnLayout', () => {
  it('renders content', () => {
    render(<SingleColumnLayout>Centered</SingleColumnLayout>);
    expect(screen.getByText('Centered')).toBeInTheDocument();
  });
});

describe('Header', () => {
  it('renders with nav items', () => {
    render(
      <Header
        navItems={[{ label: 'Home', href: '/' }]}
      />,
    );
    expect(screen.getByText('Home')).toBeInTheDocument();
  });
});

describe('PolicyEngine shell components', () => {
  it('builds country-aware navigation URLs', () => {
    const navItems = getPolicyEngineNavItems('uk');

    expect(navItems).toContainEqual({
      label: 'API',
      href: 'https://policyengine.org/uk/api',
    });
    expect(navItems.some((item) => item.label === 'Python')).toBe(false);
  });

  it('leaves the current query string and fragment out of country switch URLs', () => {
    window.history.replaceState(null, '', '/us/calculator/results?income=1#chart');
    try {
      expect(getPolicyEngineCountrySwitchUrl('uk')).toBe(
        'https://policyengine.org/uk/calculator/results',
      );
    } finally {
      window.history.replaceState(null, '', '/');
    }
  });

  it('adds a query string and fragment to country switch URLs when given', () => {
    expect(
      getPolicyEngineCountrySwitchUrl('uk', {
        pathname: '/us/california-wealth-tax/results',
        search: '?household=1',
        hash: '#chart',
      }),
    ).toBe(
      'https://policyengine.org/uk/california-wealth-tax/results?household=1#chart',
    );
  });

  it('renders the canonical PolicyEngine header', () => {
    render(<PolicyEngineHeader country="uk" />);

    expect(screen.getAllByText('Research').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Model').length).toBeGreaterThan(0);
    expect(screen.getAllByText('API').length).toBeGreaterThan(0);
  });

  it('renders the canonical PolicyEngine footer', () => {
    render(<PolicyEngineFooter country="us" />);

    expect(screen.getByText('Privacy policy')).toBeInTheDocument();
    expect(screen.getByText(/PolicyEngine/)).toBeInTheDocument();
  });

  it('wraps app content with the canonical PolicyEngine shell', () => {
    render(<PolicyEngineShell country="us">Tool content</PolicyEngineShell>);

    expect(screen.getByText('Tool content')).toBeInTheDocument();
    expect(screen.getAllByText('Donate').length).toBeGreaterThan(0);
  });

  it('renders dropdown links with a custom link component', async () => {
    const Link = ({
      children,
      href,
      ...props
    }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
      <a href={href} {...props}>
        {children}
      </a>
    );

    render(<PolicyEngineHeader country="us" linkComponent={Link} />);

    await userEvent.click(screen.getByRole('button', { name: /about/i }));
    expect(screen.getByRole('link', { name: /Team/i })).toHaveAttribute(
      'href',
      'https://policyengine.org/us/team',
    );
  });
});

describe('InputPanel', () => {
  it('renders title and children', () => {
    render(<InputPanel title="Settings">Fields</InputPanel>);
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('Fields')).toBeInTheDocument();
  });
});

describe('ResultsPanel', () => {
  it('renders children', () => {
    render(<ResultsPanel>Results</ResultsPanel>);
    expect(screen.getByText('Results')).toBeInTheDocument();
  });
});
