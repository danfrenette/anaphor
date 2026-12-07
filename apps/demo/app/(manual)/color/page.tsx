import { Section, Text, Card, CardContent, CardHeader, CardTitle } from "@anaphor/system";

const neutralRoles = [
  ["Font / tertiary", "--anaphor-font-tertiary"],
  ["Font / secondary", "--anaphor-font-secondary"],
  ["Input / disabled", "--anaphor-input-disabled"],
  ["Input / border", "--anaphor-input-border"],
  ["Foreground", "--anaphor-foreground"],
  ["Background", "--anaphor-background"],
] as const;

const chromaticRoles = [
  ["Brand", "--anaphor-brand"],
  ["Focus", "--anaphor-focus"],
  ["Danger", "--anaphor-danger"],
  ["Danger / text", "--anaphor-danger-text"],
] as const;

const colorRoles = [
  ...neutralRoles,
  ...chromaticRoles.map(([label, token]) => [label, token] as const),
] as const;

export const metadata = { title: "Color · Anaphor" };
export default function ColorPage() { return <main id="content" tabIndex={-1} className="min-w-0 px-[var(--anaphor-page-gutter)] pb-12"><article className="mx-auto max-w-[840px]">          <Section id="color" className="py-12">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="text-label tracking-[0.08em] uppercase">
                  01.01 / Color
                </p>
                <Text as="h1" variant="title" className="mt-3">
                  Color
                </Text>
              </div>
              <p className="text-label text-muted-foreground">
                OKLCH / {colorRoles.length} ROLES
              </p>
            </div>

            <Text as="p" variant="description" className="mt-4">
              Six theme-aware neutrals carry type, structure, and disabled
              states. Chromatic roles carry brand, focus, and danger. Danger text
              uses a lighter shade of the same OKLCH hue in dark mode.
              Component states derive from these values rather than introducing
              more tokens.
            </Text>

            <div className="mt-8 border-y border-border py-5">
              <div className="flex items-baseline justify-between gap-4">
                <Text as="h3" variant="label" className="uppercase">
                  Neutral roles
                </Text>
                <p className="text-label text-muted-foreground">06 roles</p>
              </div>
              <ol className="mt-3 grid gap-4 sm:grid-cols-3">
                {neutralRoles.map(([label, token]) => (
                  <li key={token}>
                    <Card variant="default">
                      <div className="h-14 rounded-t-card" style={{ backgroundColor: `var(${token})` }} />
                      <CardContent>
                        <p className="text-small font-medium">{label}</p>
                        <p className="mt-1 break-words font-mono text-label text-muted-foreground">
                          {token}
                        </p>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ol>
            </div>

            <div className="border-b border-border py-5">
              <div className="flex items-baseline justify-between gap-4">
                <Text as="h3" variant="label" className="uppercase">
                  Chromatic signals
                </Text>
                <p className="text-label text-muted-foreground">{String(chromaticRoles.length).padStart(2, "0")} roles</p>
              </div>
              <ol className="mt-3 grid gap-4 sm:grid-cols-2">
                {chromaticRoles.map(([role, token]) => (
                  <li key={role}>
                    <Card variant="default">
                      <div
                        className="h-20 rounded-t-card"
                        style={{ backgroundColor: `var(${token})` }}
                      />
                      <CardContent>
                        <p className="text-small font-medium">{role}</p>
                        <p className="mt-1 break-words font-mono text-label text-muted-foreground">
                          {token}
                        </p>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8">
              <Card variant="default">
                <CardHeader>
                  <CardTitle as="h3" variant="label">
                    Color roles
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="divide-y divide-border">
                    {colorRoles.map(([label, token]) => (
                      <li key={token} className="grid min-h-10 grid-cols-[20px_1fr] items-center gap-3 py-2">
                        <span
                          className="size-5 border border-border"
                          style={{ backgroundColor: `var(${token})` }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0 sm:flex sm:items-baseline sm:justify-between sm:gap-3">
                          <p className="text-small font-medium">{label}</p>
                          <p className="break-words font-mono text-label text-muted-foreground">
                            {token}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </Section>

</article></main>; }
