import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import Section from '@/components/ui/Section'
import SectionHeading from '@/components/ui/SectionHeading'
import Container from '@/components/ui/Container'
import Reveal from '@/components/ui/Reveal'
import Badge from '@/components/ui/Badge'
import ArrowLink from '@/components/ui/ArrowLink'
import { ArrowRightIcon, ArrowUpRightIcon } from '@/components/ui/Icons'
import ExperienceTimeline, {
  collapseExperience,
} from '@/components/engineers/ExperienceTimeline'
import GithubPanel from '@/components/engineers/GithubPanel'
import OwnCompanyLink from '@/components/engineers/OwnCompanyLink'
import PortfolioViewer from '@/components/engineers/PortfolioViewer'
import ProjectsSection from '@/components/engineers/ProjectsSection'
import LifeGallery from '@/components/engineers/LifeGallery'
import { Education, Skills } from '@/components/engineers/EducationSkills'
import { Blocks, InlineText } from '@/components/engineers/Markdown'
import SectionIndex from '@/components/engineers/SectionIndex'
import ShowAll from '@/components/engineers/ShowAll'
import { collapseProjects } from '@/components/engineers/ProjectsSection'
import { dossierText } from '@/lib/engineers-dossier'
import { engineers, getEngineerById, getOtherEngineer } from '@/lib/engineers'
import { engineerGithub } from '@/lib/engineers-github'
import { readBio } from '@/lib/engineers-bio'
import { imageSizes } from '@/lib/engineers-media'
import { pageMetadata } from '@/lib/metadata'
import {
  capitalize,
  firstName,
  groupExperience,
  groupProjects,
  listJoin,
  publishedLinks,
} from '@/lib/engineers-view'

export function generateStaticParams() {
  return engineers.map((e) => ({ id: e.id }))
}

export function generateMetadata({
  params,
}: {
  params: { id: string }
}): Metadata {
  const e = getEngineerById(params.id)
  if (!e) return { title: 'Profile not found · Sideband' }
  return pageMetadata({
    title: `${e.name} · ${e.role} · Sideband`,
    description: e.shortBio,
    path: `/engineers/${e.id}`,
    socialTitle: `${e.name} · ${e.role}`,
    type: 'profile',
    ...(e.portrait && {
      image: {
        url: e.portrait.src,
        width: e.portrait.width,
        height: e.portrait.height,
        alt: e.name,
      },
    }),
  })
}

export default function EngineerPage({ params }: { params: { id: string } }) {
  const engineer = getEngineerById(params.id)
  if (!engineer) notFound()

  const first = firstName(engineer)
  const gh = engineerGithub(engineer)
  const bio = readBio(engineer.id)
  const text = dossierText(engineer, bio)
  const { words, offDuty } = text
  const wordCount =
    words?.blocks.find((b) => b.type === 'list')?.items.length ?? 0
  const links = publishedLinks(engineer)
  const groups = groupExperience(engineer.experience ?? [])
  const projects = groupProjects(engineer)
  const projectCount = Object.values(projects).reduce(
    (n, group) => n + group.length,
    0,
  )
  const parts = [
    projects.studio.length > 0 &&
      `${projects.studio.length} ${projects.studio.length === 1 ? 'is a Sideband product' : 'are Sideband products'}`,
    projects.featured.length > 0 &&
      `${projects.featured.length} ${projects.featured.length === 1 ? 'is' : 'are'} featured on ${first}'s own site`,
    projects.ventures.length > 0 &&
      `${projects.ventures.length} ${projects.ventures.length === 1 ? 'is a venture' : 'are ventures'} ${first} runs outside Sideband`,
    projects.other.length > 0 && `${projects.other.length} more follow`,
  ].filter(Boolean) as string[]
  const projectsLede = `${projectCount} ${projectCount === 1 ? 'project' : 'projects'}. ${capitalize(listJoin(parts))}.`
  const lifestyle = engineer.lifestyle ?? []
  const next = getOtherEngineer(engineer.id)
  const projectTargets = collapseProjects(projects, 'projects', 1)
  const roleCount = groups.reduce((n, g) => n + g.roles.length, 0)

  const meta = [
    { label: 'Based in', value: engineer.contact.location },
    { label: 'Availability', value: engineer.availability },
    { label: 'Speaks', value: text.speaks && listJoin(text.speaks) },
  ].filter((m): m is { label: string; value: string } => Boolean(m.value))

  const interests =
    text.interests.length > 0 ? (
      <ul aria-label="Interests" className="flex flex-wrap gap-2">
        {text.interests.map((i) => (
          <li key={i}>
            <Badge>{i}</Badge>
          </li>
        ))}
      </ul>
    ) : null
  const hasOffDuty = Boolean(offDuty || interests)

  const hasEducation =
    (engineer.education?.length ?? 0) > 0 || (engineer.skills?.length ?? 0) > 0
  const index = [
    { id: 'about', label: `About ${first}` },
    projectCount > 0 && { id: 'projects', label: 'Projects' },
    lifestyle.length > 0 && { id: 'off-duty', label: 'Off duty' },
    engineer.portfolio && { id: 'site', label: 'Portfolio' },
    groups.length > 0 && { id: 'experience', label: 'Experience' },
    hasEducation && {
      id: 'education',
      label: (engineer.education?.length ?? 0) > 0 ? 'Education' : 'Skills',
    },
    gh && { id: 'github', label: 'GitHub' },
  ].filter(Boolean) as { id: string; label: string }[]

  return (
    <>
      {/* Header */}
      <section
        aria-labelledby="engineer-name"
        className="pb-14 pt-24 sm:pb-16 sm:pt-28"
      >
        <Container>
          <Reveal trigger="mount">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-2 text-small text-sideband-muted">
                <li>
                  <Link
                    href="/engineers"
                    className="transition-colors duration-hover hover:text-sideband-text"
                  >
                    People
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li
                  aria-current="page"
                  className="text-sideband-text-secondary"
                >
                  {engineer.name}
                </li>
              </ol>
            </nav>
          </Reveal>

          <div
            data-wave="profile"
            className="mt-9 grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_34%] md:gap-12 lg:gap-20"
          >
            <div className="min-w-0">
              <Reveal trigger="mount" delay={70}>
                <h1
                  id="engineer-name"
                  className="text-[clamp(2.8rem,7vw,6.2rem)] font-medium leading-[0.95] tracking-[-0.052em] text-sideband-text [overflow-wrap:anywhere]"
                >
                  {engineer.name}
                </h1>
              </Reveal>
              <Reveal trigger="mount" delay={140}>
                <p className="mt-5 text-body font-medium text-sideband-text">
                  {engineer.role} at Sideband
                </p>
                <OwnCompanyLink person={engineer} className="mt-4" />
              </Reveal>
              <Reveal trigger="mount" delay={210}>
                <p className="mt-5 max-w-[33rem] text-lead text-sideband-text-secondary">
                  {engineer.shortBio}
                </p>
              </Reveal>

              {meta.length > 0 && (
                <Reveal trigger="mount" delay={280}>
                  <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
                    {meta.map((m) => (
                      <div key={m.label}>
                        <dt className="text-small text-sideband-muted">
                          {m.label}
                        </dt>
                        <dd className="mt-1 text-small text-sideband-text">
                          {m.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Reveal>
              )}

              <Reveal trigger="mount" delay={350}>
                <h2 className="sr-only">Links</h2>
                <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-1">
                  {links.map((l) => (
                    <li key={l.label} className="min-w-0">
                      <a
                        href={l.href}
                        {...(l.external
                          ? { target: '_blank', rel: 'noopener noreferrer' }
                          : {})}
                        className="group inline-flex min-h-11 items-center gap-2 rounded-inner text-small font-medium text-sideband-text-secondary hover:text-sideband-text"
                      >
                        <span>{l.label}</span>
                        <span className="sr-only"> {l.value}</span>
                        {l.external ? (
                          <ArrowUpRightIcon
                            size={13}
                            className="shrink-0 text-sideband-muted transition-transform duration-hover ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          />
                        ) : (
                          <ArrowRightIcon
                            size={13}
                            className="shrink-0 text-sideband-muted transition-transform duration-hover ease-out group-hover:translate-x-1"
                          />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <div className="max-md:order-first">
              {engineer.portrait && (
                <Reveal trigger="mount" delay={210}>
                  <Image
                    src={engineer.portrait.src}
                    alt={`${engineer.name}, portrait`}
                    width={engineer.portrait.width}
                    height={engineer.portrait.height}
                    priority
                    sizes={`(min-width: 1024px) ${Math.min(416, engineer.portrait.width)}px, (min-width: 640px) 60vw, 100vw`}
                    // A portrait published smaller than the column is shown at its own size and shape, not enlarged.
                    style={
                      engineer.portrait.width < 416
                        ? {
                            maxWidth: engineer.portrait.width,
                            aspectRatio: `${engineer.portrait.width} / ${engineer.portrait.height}`,
                          }
                        : undefined
                    }
                    className="aspect-square w-full max-w-[9rem] rounded-panel bg-sideband-surface object-cover object-top md:aspect-[4/5] md:max-w-[26rem]"
                  />
                </Reveal>
              )}
            </div>
          </div>
        </Container>
      </section>

      <SectionIndex items={index} />

      {/* Bio */}
      <Section
        id="about"
        labelledBy="bio-title"
        tone="surface"
        className="scroll-mt-16 !py-16"
      >
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <Reveal>
              <h2 id="bio-title" className="text-head text-sideband-text">
                About {first}
              </h2>
            </Reveal>
            <Reveal delay={70}>
              <div
                id="about-text"
                className="mt-7 max-w-prose space-y-5 text-body text-sideband-text-secondary"
              >
                {engineer.longBio.map((p) => (
                  <p key={p.slice(0, 40)}>{p}</p>
                ))}
              </div>
              {engineer.longBio.length > 2 && (
                <ShowAll
                  targets={[{ id: 'about-text', keep: 2 }]}
                  total={engineer.longBio.length}
                  noun="paragraphs"
                  label={`Read the rest about ${first}`}
                  className="mt-6"
                />
              )}
            </Reveal>
          </div>
          <div className="flex flex-col gap-12">
            {bio?.quote && (
              <Reveal delay={70}>
                <blockquote className="max-w-[29rem] text-[clamp(1.5rem,2.3vw,2.1rem)] font-medium leading-[1.2] tracking-[-0.025em] text-sideband-text">
                  <InlineText content={bio.quote} />
                </blockquote>
              </Reveal>
            )}
            {words && (
              <Reveal delay={140}>
                <h3 className="text-body font-medium text-sideband-text">
                  {words.title}
                </h3>
                <Blocks
                  blocks={words.blocks}
                  listId="words-list"
                  className="mt-4 text-sideband-text-secondary"
                />
                {wordCount > 2 && (
                  <ShowAll
                    targets={[{ id: 'words-list', keep: 2 }]}
                    total={wordCount}
                    noun="quotes"
                    className="mt-6"
                  />
                )}
              </Reveal>
            )}
            {hasOffDuty && lifestyle.length === 0 && (
              <Reveal delay={210}>
                <h3 className="text-body font-medium text-sideband-text">
                  Off duty
                </h3>
                {offDuty && (
                  <Blocks
                    blocks={offDuty.blocks}
                    className="mt-4 text-sideband-text-secondary"
                  />
                )}
                {interests && <div className="mt-5">{interests}</div>}
              </Reveal>
            )}
          </div>
        </div>
      </Section>

      {/* Projects */}
      {projectCount > 0 && (
        <Section
          id="projects"
          labelledBy="projects-title"
          className="scroll-mt-16"
        >
          <SectionHeading
            id="projects-title"
            title="Projects"
            lede={projectsLede}
          />
          <div className="mt-14">
            <ProjectsSection
              groups={projects}
              first={first}
              idPrefix="projects"
            />
            {projectTargets.length > 0 && (
              <ShowAll
                targets={projectTargets}
                total={projectCount}
                noun="projects"
                className="mt-10"
              />
            )}
          </div>
        </Section>
      )}

      {/* Off duty, with photos */}
      {lifestyle.length > 0 && (
        <Section id="off-duty" labelledBy="life-title" className="scroll-mt-16">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
            <Reveal>
              <h2 id="life-title" className="text-head text-sideband-text">
                Off duty
              </h2>
            </Reveal>
            <Reveal delay={70} className="flex flex-col gap-6">
              {offDuty && (
                <Blocks
                  blocks={offDuty.blocks}
                  className="text-sideband-text-secondary"
                />
              )}
              {interests}
            </Reveal>
          </div>
          <div className="mt-14">
            <LifeGallery
              images={lifestyle}
              sizes={imageSizes(lifestyle.map((l) => l.src))}
              listId="life-list"
            />
            {lifestyle.length > 1 && (
              <ShowAll
                targets={[{ id: 'life-list', keep: 1 }]}
                total={lifestyle.length}
                noun="photos"
                className="mt-4"
              />
            )}
          </div>
        </Section>
      )}

      {/* Portfolio */}
      {engineer.portfolio && (
        <Section
          id="site"
          labelledBy="portfolio-title"
          className="scroll-mt-16"
        >
          <SectionHeading
            id="portfolio-title"
            title={`${first}’s portfolio`}
            lede={engineer.portfolio.summary}
            actions={
              <ArrowLink href={engineer.portfolio.url} external>
                Visit{' '}
                {engineer.portfolio.url
                  .replace(/^https?:\/\/(www\.)?/, '')
                  .replace(/\/$/, '')}
              </ArrowLink>
            }
          />
          <div className="mt-14">
            <PortfolioViewer
              pages={engineer.portfolio.pages}
              first={first}
              idPrefix={`${engineer.id}-portfolio`}
            />
          </div>
        </Section>
      )}

      {/* Experience */}
      {groups.length > 0 && (
        <Section
          id="experience"
          labelledBy="experience-title"
          className="scroll-mt-16"
        >
          <SectionHeading
            id="experience-title"
            title="Experience"
            lede={`${roleCount} roles at ${groups.length} ${groups.length === 1 ? 'organization' : 'organizations'}, newest first.`}
          />
          <div className="mt-14">
            <ExperienceTimeline
              groups={groups}
              listId="experience-list"
              omitHighlights={text.ventureNames}
            />
            {groups.length > 0 && (
              <ShowAll
                targets={collapseExperience(groups, 'experience-list', 2)}
                total={groups.length}
                noun="organizations"
                label={`Show the full history, all ${roleCount} roles`}
                className="mt-8"
              />
            )}
          </div>
        </Section>
      )}

      {/* Education and skills */}
      {hasEducation && (
        <Section
          id="education"
          labelledBy="education-title"
          tone="surface"
          className="scroll-mt-16"
        >
          <div className="grid gap-24 lg:grid-cols-2 lg:gap-20">
            {engineer.education && engineer.education.length > 0 && (
              <div className="min-w-0">
                <Reveal>
                  <h2
                    id="education-title"
                    className="text-head text-sideband-text"
                  >
                    Education
                  </h2>
                </Reveal>
                <div className="mt-10">
                  <Education entries={engineer.education} />
                </div>
              </div>
            )}
            {engineer.skills && engineer.skills.length > 0 && (
              <div className="min-w-0">
                <Reveal>
                  <h2
                    id={
                      engineer.education?.length ? undefined : 'education-title'
                    }
                    className="text-head text-sideband-text"
                  >
                    Skills
                  </h2>
                </Reveal>
                <Reveal delay={70} className="mt-10">
                  <Skills groups={engineer.skills} listId="skills-list" />
                </Reveal>
                {engineer.skills.length > 1 && (
                  <ShowAll
                    targets={[{ id: 'skills-list', keep: 1 }]}
                    total={engineer.skills.length}
                    noun="skill groups"
                    className="mt-8"
                  />
                )}
              </div>
            )}
          </div>
        </Section>
      )}

      {/* GitHub */}
      {gh && (
        <Section id="github" labelledBy="github-title" className="scroll-mt-16">
          <SectionHeading
            id="github-title"
            title="On GitHub"
            lede={`${first}'s public activity${gh.pinned.length > 0 ? ', languages and pinned work' : ' and languages'}, from the studio's GitHub snapshot.`}
          />
          <div className="mt-14">
            <GithubPanel gh={gh} accent={engineer.accentColor} first={first} />
          </div>
        </Section>
      )}

      {/* Next profile */}
      {next && next.id !== engineer.id && (
        <Section labelledBy="next-title" spacing="tight" className="pb-section">
          <h2 id="next-title" className="sr-only">
            Next profile
          </h2>
          <Link
            href={`/engineers/${next.id}`}
            className="group flex items-center gap-3 rounded-panel bg-sideband-surface p-4 transition-colors duration-hover ease-standard hover:bg-sideband-surface-2 sm:gap-6 sm:p-6 md:p-8"
          >
            {next.portrait && (
              <Image
                src={next.portrait.src}
                alt=""
                width={160}
                height={160}
                className="h-14 w-14 shrink-0 rounded-full object-cover sm:h-20 sm:w-20 md:h-24 md:w-24"
              />
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-head text-sideband-text max-sm:text-[1.625rem]">
                {next.name}
              </span>
              <span className="mt-2 block text-small text-sideband-text-secondary">
                More from the team
              </span>
            </span>
            <ArrowRightIcon
              size={24}
              className="shrink-0 text-sideband-text-secondary transition-transform duration-hover ease-out group-hover:translate-x-1"
            />
          </Link>
        </Section>
      )}
    </>
  )
}
