import Image from 'next/image'
import type { ProjectImage } from '@/lib/projects'
import sizes from '@/lib/image-sizes.json'
import styles from './Project.module.css'

type Measured = ProjectImage & { width: number; height: number; ratio: number }

export const measure = (image: ProjectImage): Measured => {
  const [width, height] = (sizes as unknown as Record<string, [number, number]>)[image.src] ?? [4, 3]
  return { ...image, width, height, ratio: width / height }
}

const sum = (row: Measured[]) => row.reduce((total, image) => total + image.ratio, 0)

/* Monta linhas de mesma altura com qualquer quantidade de fotos, em pé ou deitadas:
   uma linha mais aberta, outra mais cheia, e nenhuma foto sozinha sobrando no fim. */
function toRows(images: Measured[]) {
  const rows: Measured[][] = []
  let row: Measured[] = []
  images.forEach((image) => {
    const limit = rows.length % 2 ? 3 : 1.6
    if (row.length && sum(row) >= 1.3 && (row.length === 3 || sum(row) + image.ratio > limit)) {
      rows.push(row)
      row = []
    }
    row.push(image)
  })
  const last = rows.at(-1)
  if (last && sum(row) < 1.3) last.push(...row)
  else if (row.length) rows.push(row)
  return rows
}

export default function Gallery({ images, title }: { images: ProjectImage[]; title: string }) {
  return (
    <div className={styles.gallery}>
      {toRows(images.map(measure)).map((row) => (
        <div key={row[0].src} className={styles.row} style={{ maxWidth: sum(row) < 1.3 ? `calc(88svh * ${sum(row).toFixed(3)})` : undefined }}>
          {row.map((image) => (
            <figure key={image.src} style={{ flexGrow: Number(image.ratio.toFixed(4)) }}>
              <Image
                src={image.src}
                alt={`${title}: ${image.label}`}
                width={image.width}
                height={image.height}
                sizes={`(max-width: 767px) 100vw, ${Math.ceil((88 * image.ratio) / sum(row))}vw`}
              />
              <figcaption>{image.label}</figcaption>
            </figure>
          ))}
        </div>
      ))}
    </div>
  )
}
