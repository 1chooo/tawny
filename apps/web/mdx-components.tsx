import type { MDXComponents } from 'mdx/types'
import type { ComponentPropsWithoutRef } from 'react'
import { withBasePath } from '@/lib/base-path'
import { Link } from '@/lib/art/navigation'
import { Callout } from '@/components/art/mdx/callout'
import { CodeBlock } from '@/components/art/mdx/code-block'
import { FileTree } from '@/components/art/mdx/file-tree'
import { GapDemo } from '@/components/art/mdx/gap-demo'
import { InlineCode, inlineCodeClass } from '@/components/art/mdx/inline-code'
import { StackCards } from '@/components/art/mdx/stack-cards'
import { Step, Steps } from '@/components/art/mdx/steps'
import { TagDemoWrapper } from '@/components/art/mdx/tag-demo-wrapper'
import { DomTreeExplorer } from '@/components/dev/demos/dom-tree-explorer'
import { EventPropagationDemo } from '@/components/dev/demos/event-propagation-demo'
import { CssLayoutDemo } from '@/components/dev/demos/css-layout-demo'
import { BellCurveDemo } from '@/components/dev/demos/bell-curve-demo'
import { TcpDemo } from '@/components/dev/demos/tcp-demo'
import { RestApiDemo } from '@/components/dev/demos/rest-api-demo'

function MdxLink({
  href,
  children,
  ...rest
}: ComponentPropsWithoutRef<'a'>) {
  if (href?.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    )
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  )
}

function MdxImg(props: ComponentPropsWithoutRef<'img'>) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      src={typeof props.src === 'string' ? withBasePath(props.src) : props.src}
      alt={props.alt ?? ''}
      className="border-art-border my-8 h-auto max-w-full rounded-sm border"
    />
  )
}

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
    Callout,
    CodeBlock,
    FileTree,
    GapDemo,
    InlineCode,
    StackCards,
    Step,
    Steps,
    TagDemo: TagDemoWrapper,
    DomTreeExplorer,
    EventPropagationDemo,
    CssLayoutDemo,
    BellCurveDemo,
    TcpDemo,
    RestApiDemo,
    h1: (props) => (
      <h1
        {...props}
        className="font-(family-name:--font-serif-display) mb-6 mt-10 text-4xl tracking-tight text-art-ink md:text-5xl"
      />
    ),
    h2: (props) => (
      <h2
        {...props}
        className="font-(family-name:--font-serif-display) mb-4 mt-12 text-2xl tracking-tight text-art-ink md:text-3xl"
      />
    ),
    h3: (props) => (
      <h3
        {...props}
        className="font-(family-name:--font-serif-display) mb-3 mt-10 text-xl text-art-ink md:text-2xl"
      />
    ),
    p: (props) => (
      <p
        {...props}
        className="mb-6 text-base leading-relaxed text-art-ink md:text-lg"
      />
    ),
    a: MdxLink,
    ul: (props) => (
      <ul
        {...props}
        className="mb-6 list-disc space-y-2 pl-6 text-art-ink md:text-lg"
      />
    ),
    ol: (props) => (
      <ol
        {...props}
        className="mb-6 list-decimal space-y-2 pl-6 text-art-ink md:text-lg"
      />
    ),
    li: (props) => <li {...props} className="leading-relaxed" />,
    blockquote: (props) => (
      <blockquote
        {...props}
        className="border-art-border font-(family-name:--font-serif-display) my-8 border-l-2 pl-6 text-lg italic text-art-ink-muted md:text-xl"
      />
    ),
    hr: () => <hr className="border-art-border my-14 border-t" />,
    code: (props) => <code {...props} className={inlineCodeClass} />,
    pre: (props) => (
      <pre
        {...props}
        className="border-art-border bg-art-surface text-art-ink font-mono my-8 overflow-x-auto rounded-lg border p-4 text-sm leading-relaxed"
      />
    ),
    table: (props) => (
      <div className="my-8 overflow-x-auto">
        <table
          {...props}
          className="w-full border-collapse text-left text-sm md:text-base"
        />
      </div>
    ),
    th: (props) => (
      <th
        {...props}
        className="border-art-border text-art-ink border-b px-3 py-2 font-medium"
      />
    ),
    td: (props) => (
      <td
        {...props}
        className="border-art-border text-art-ink-muted border-b px-3 py-2"
      />
    ),
    img: MdxImg,
  }
}
