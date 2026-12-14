import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Callout } from 'fumadocs-ui/components/callout';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { MDXComponents } from 'mdx/types';
import { BillingQuotaCalculator } from '@/components/billing-quota-calculator';
import { MiraCheatSheetExplorer } from '@/components/cheatsheet-explorer';
import { InteractiveChecklist } from '@/components/interactive-checklist';
import { LearningProgressBanner } from '@/components/learning-progress';
import { MiraSetupWizard } from '@/components/mira-setup-wizard';
import { SkillMcpGenerator } from '@/components/skill-mcp-generator';
import { SpaceSandboxAdvisor } from '@/components/space-sandbox-advisor';
import { WorkflowSimulator } from '@/components/workflow-simulator';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    Callout,
    Card,
    Cards,
    Step,
    Steps,
    Tab,
    Tabs,
    MiraSetupWizard,
    BillingQuotaCalculator,
    WorkflowSimulator,
    SpaceSandboxAdvisor,
    SkillMcpGenerator,
    MiraCheatSheetExplorer,
    InteractiveChecklist,
    LearningProgressBanner,
    ...components,
  };
}

export function useMDXComponents(components?: MDXComponents): MDXComponents {
  return getMDXComponents(components);
}
