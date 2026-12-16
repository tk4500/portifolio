import projectsDataRaw from '../assets/data/projects.json'
import reviewsDataRaw from '../assets/data/reviews.json'

export interface Review {
  source: string
  rating: number
  comment: string | null
  period: Record<string, string>
}

const projectsByLocale = projectsDataRaw as Record<string, any[]>
const reviewsData = reviewsDataRaw as {
  profiles: Record<string, string>
  projects: Record<string, Review[]>
}

export function getProjects(locale: string): any[] {
  return projectsByLocale[locale] || projectsByLocale['en'] || []
}

export function isFolder(project: any): boolean {
  return project?.type === 'folder' && Array.isArray(project.children)
}

/** Finds a project by id at the top level or inside a folder. */
export function findProject(locale: string, id: string): any | undefined {
  for (const project of getProjects(locale)) {
    if (project.id === id) return project
    if (isFolder(project)) {
      const child = project.children.find((c: any) => c.id === id)
      if (child) return child
    }
  }
  return undefined
}

export function getReviews(projectId: string): Review[] {
  return reviewsData.projects[projectId] || []
}

export function averageRating(projectId: string): number | null {
  const reviews = getReviews(projectId)
  if (reviews.length === 0) return null
  return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
}

export function reviewSourceUrl(source: string): string | undefined {
  return reviewsData.profiles[source]
}
