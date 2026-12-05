import type { Metadata } from 'next'
import { ChangelogFeed } from '@/components/changelog/changelog-feed'

export const metadata: Metadata = {
  title: 'Changelog — Tawny',
  description: 'New designs, components, and improvements to Tawny.',
}

export default function ChangelogPage() {
  return <ChangelogFeed page={1} legacyQuery />
}
