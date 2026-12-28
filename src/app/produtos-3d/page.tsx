import FrontPage, { frontMetadata } from '@/components/fronts/FrontPage'
import Models from '@/components/models/Models'

export const metadata = frontMetadata('produtos-3d')

export default function Page() {
  return (
    <FrontPage id="produtos-3d">
      <Models />
    </FrontPage>
  )
}
