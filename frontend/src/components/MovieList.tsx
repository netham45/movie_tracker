import React, { useState, useEffect, useMemo, useRef } from 'react'
import { SimpleGrid, Box } from '@chakra-ui/react'
import type { Movie, MovieData, MovieFilters } from '../types'
import { MovieCard } from './MovieCard'

interface MovieListProps {
  listName: keyof MovieData
  movies: Movie[]
  filters: MovieFilters
  sortOrder: 'title' | 'date' | 'score'
  sortDirection: 'asc' | 'desc'
  onRate: (title: string) => void
  onUpdateMovie: (title: string, newList: string, newScore?: number) => void
  onDeleteMovie: (title: string) => void
  onGenreSelect: (genre: string) => void
  onMovieClick: (movie: Movie, listName: string) => void
}

export const MovieList: React.FC<MovieListProps> = ({
  listName,
  movies,
  filters,
  sortOrder,
  sortDirection,
  onRate,
  onUpdateMovie,
  onDeleteMovie,
  onGenreSelect,
  onMovieClick,
}) => {
  const [displayCount, setDisplayCount] = useState(20)
  const loadMoreRef = useRef<HTMLDivElement>(null)

  // Filter and sort movies
  const filteredAndSortedMovies = useMemo(() => {
    const normalize = (value?: string) => value?.toLowerCase() ?? ''
    const query = normalize(filters.searchQuery).trim()
    const languageQuery = normalize(filters.language).trim()

    const extractYearFromTitle = (title: string) => {
      const match = title.match(/\((\d{4})\)\s*$/)
      return match ? Number(match[1]) : null
    }

    const extractRuntimeFromText = (movie: Movie) => {
      const source = [movie.description, ...(movie.keywords ?? [])].filter(Boolean).join(' ')
      const match = source.match(/\b(\d{2,3})\s*(min|mins|minutes)\b/i)
      return match ? Number(match[1]) : null
    }

    const getMovieGenres = (movie: Movie) => {
      const merged = [...(movie.genres ?? []), ...(movie.keywords ?? [])]
      return new Set(merged.map(normalize).filter(Boolean))
    }

    const filtered = movies.filter((movie: Movie) => {
      const movieGenres = getMovieGenres(movie)
      const includeMatch = filters.includeGenres.length === 0
        || filters.includeGenres.some((genre) => movieGenres.has(normalize(genre)))
      const excludeMatch = filters.excludeGenres.length === 0
        || filters.excludeGenres.every((genre) => !movieGenres.has(normalize(genre)))

      if (!includeMatch || !excludeMatch) {
        return false
      }

      const year = movie.year ?? extractYearFromTitle(movie.title)
      if (filters.yearMin !== null && (year === null || year < filters.yearMin)) {
        return false
      }
      if (filters.yearMax !== null && (year === null || year > filters.yearMax)) {
        return false
      }

      const runtime = movie.runtime_minutes ?? extractRuntimeFromText(movie)
      if (filters.runtimeMin !== null && (runtime === null || runtime < filters.runtimeMin)) {
        return false
      }
      if (filters.runtimeMax !== null && (runtime === null || runtime > filters.runtimeMax)) {
        return false
      }

      if (filters.minRating !== null) {
        if (movie.score === undefined || movie.score < filters.minRating) {
          return false
        }
      }

      if (languageQuery) {
        const languageMatch = normalize(movie.language).includes(languageQuery)
          || normalize(movie.description).includes(languageQuery)
          || (movie.keywords ?? []).some((keyword) => normalize(keyword).includes(languageQuery))
        if (!languageMatch) {
          return false
        }
      }

      if (!query) {
        return true
      }

      const titleMatch = normalize(movie.title).includes(query)
      const keywordMatch = (movie.keywords ?? []).some((keyword) => normalize(keyword).includes(query))
      const descriptionMatch = normalize(movie.description).includes(query)
      const castMatch = (movie.credits?.cast ?? []).some((actor) => normalize(actor).includes(query))
      const directorMatch = (movie.credits?.directors ?? []).some((director) => normalize(director).includes(query))
      const writerMatch = (movie.credits?.writers ?? []).some((writer) => normalize(writer).includes(query))

      switch (filters.searchField) {
        case 'title':
          return titleMatch
        case 'actor':
          return castMatch
        case 'director':
          return directorMatch
        default:
          return titleMatch || keywordMatch || descriptionMatch || castMatch || directorMatch || writerMatch
      }
    })

    // Sort
    return filtered.sort((a: Movie, b: Movie) => {
      if (sortOrder === 'title') {
        return sortDirection === 'asc' 
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title)
      } else if (sortOrder === 'date') {
        return sortDirection === 'asc'
          ? new Date(a.added_date).getTime() - new Date(b.added_date).getTime()
          : new Date(b.added_date).getTime() - new Date(a.added_date).getTime()
      } else { // score
        const scoreA = a.score || 0
        const scoreB = b.score || 0
        return sortDirection === 'asc' ? scoreA - scoreB : scoreB - scoreA
      }
    })
  }, [movies, filters, sortOrder, sortDirection])

  // Reset display count when filters change
  useEffect(() => {
    setDisplayCount(20)
    window.scrollTo(0, 0)
  }, [filters, sortOrder, sortDirection])

  // Handle scroll
  useEffect(() => {
    const handleScroll = () => {
      if (loadMoreRef.current) {
        const rect = loadMoreRef.current.getBoundingClientRect()
        const isVisible = rect.top <= window.innerHeight + 100

        if (isVisible && displayCount < filteredAndSortedMovies.length) {
          setDisplayCount(prev => Math.min(prev + 20, filteredAndSortedMovies.length))
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [displayCount, filteredAndSortedMovies.length])

  const visibleMovies = filteredAndSortedMovies.slice(0, displayCount)

  return (
    <Box>
      <SimpleGrid columns={{ base: 1, md: 2, lg: 3, xl: 4 }} spacing={6}>
        {visibleMovies.map((movie: Movie) => (
          <MovieCard
            key={movie.title}
            movie={movie}
            listName={listName}
            onRate={onRate}
            onUpdateMovie={onUpdateMovie}
            onDeleteMovie={onDeleteMovie}
            onGenreSelect={onGenreSelect}
            onMovieClick={(movie) => onMovieClick(movie, listName)}
          />
        ))}
      </SimpleGrid>
      
      {displayCount < filteredAndSortedMovies.length && (
        <Box ref={loadMoreRef} h="20px" mt={6} />
      )}
    </Box>
  )
}
