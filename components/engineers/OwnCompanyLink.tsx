import Image from 'next/image'
import { ArrowUpRightIcon } from '@/components/ui/Icons'
import { cx } from '@/components/ui/cx'
import type { OwnCompany } from '@/lib/engineers'

interface OwnCompanyLinkProps {
  person: { name: string; ownCompany?: OwnCompany | null }
  className?: string
}

/**
 * The company a person founded outside Sideband, under their name: its logo
 * on a link to its site, and its backer's mark beside it. The line below says
 * who founded it and that it is outside Sideband, so it never reads as a
 * studio product. Renders nothing for someone without one.
 */
export default function OwnCompanyLink({
  person,
  className,
}: OwnCompanyLinkProps) {
  const company = person.ownCompany
  if (!company) return null
  return (
    <div className={cx('text-small', className)}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <a
          href={company.url}
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 inline-flex h-7 items-center gap-2 rounded-full bg-sideband-surface-2 pl-1.5 pr-2.5 text-sideband-text transition-colors duration-hover ease-standard hover:bg-sideband-surface-3 group-hover:bg-sideband-surface-3"
        >
          <Image
            src={company.logo}
            alt=""
            width={18}
            height={18}
            className="h-[18px] w-[18px] rounded-[4px]"
          />
          {company.name}
          <ArrowUpRightIcon size={12} className="text-sideband-muted" />
        </a>
        <span className="inline-flex items-center gap-1.5 text-sideband-text-secondary">
          <Image
            src={company.backerLogo}
            alt=""
            width={16}
            height={16}
            className="h-4 w-4 rounded-[3px]"
          />
          {company.backer}
        </span>
      </div>
      <p className="mt-2 text-sideband-muted">
        Founded by {person.name.split(' ')[0]}, outside Sideband
      </p>
    </div>
  )
}
