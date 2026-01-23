import React, { useState, useEffect, useMemo, useRef } from 'react'
import {
  SimpleGrid,
  Box,
  Stack,
  HStack,
  Checkbox,
  Text,
  Spacer,
  Button,
  Select,
  NumberInput,
  NumberInputField,
} from '@chakra-ui/react'
import type { Movie, MovieData } from '../types'
import { MovieCard } from './MovieCard'

interface MovieListProps {
  listName: keyof MovieData
  movies: Movie[]
  searchQuery: string
  selectedGenre: string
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
  searchQuery,
  selectedGenre,
  sortOrder,
  sortDirection,
  onRate,
  onUpdateMovie,
  onDeleteMovie,
  onGenreSelect,
  onMovieClick,
}) => {
  const [displayCount, setDisplayCount] = useState(20)
  const [selectedTitles, setSelectedTitles] = useState<string[]>([])
  const [bulkTargetList, setBulkTargetList] = useState<string>(listName)
  const [bulkScore, setBulkScore] = useState<number>(7)
  const loadMoreRef = useRef<HTMLDivElement>(null)

  // Filter and sort movies
  const filteredAndSortedMovies = useMemo(() => {
    // Filter
    const filtered = movies.filter((movie: Movie) => {
      const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        movie.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        movie.keywords?.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()))
      
      const matchesGenre = !selectedGenre || movie.keywords?.includes(selectedGenre)
      
      return matchesSearch && matchesGenre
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
  }, [movies, searchQuery, selectedGenre, sortOrder, sortDirection])

  useEffect(() => {
    setBulkTargetList(listName)
  }, [listName])

  useEffect(() => {
    setSelectedTitles((prev) => prev.filter((title) => movies.some((movie) => movie.title === title)))
  }, [movies])

  // Reset display count when filters change
  useEffect(() => {
    setDisplayCount(20)
    window.scrollTo(0, 0)
  }, [searchQuery, selectedGenre, sortOrder, sortDirection])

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
  const filteredTitles = filteredAndSortedMovies.map((movie) => movie.title)
  const allSelected = filteredTitles.length > 0 && filteredTitles.every((title) => selectedTitles.includes(title))
  const selectionCount = selectedTitles.length

  const handleSelectAllToggle = () => {
    setSelectedTitles(allSelected ? [] : filteredTitles)
  }

  const handleSelectTitle = (title: string, selected: boolean) => {
    setSelectedTitles((prev) => {
      if (selected) {
        return prev.includes(title) ? prev : [...prev, title]
      }
      return prev.filter((item) => item !== title)
    })
  }

  const handleBulkMove = async () => {
    for (const title of selectedTitles) {
      await onUpdateMovie(title, bulkTargetList, bulkTargetList === 'watched' ? bulkScore : undefined)
    }
    setSelectedTitles([])
  }

  const handleBulkDelete = async () => {
    for (const title of selectedTitles) {
      await onDeleteMovie(title)
    }
    setSelectedTitles([])
  }

  return (
    <Box>
      <Stack spacing={4}>
        {filteredAndSortedMovies.length > 0 && (
          <HStack spacing={3} align="center" flexWrap="wrap">
            <Checkbox
              isChecked={allSelected}
              isIndeterminate={selectionCount > 0 && !allSelected}
              onChange={handleSelectAllToggle}
            >
              Select all
            </Checkbox>
            <Text color="gray.500">{selectionCount} selected</Text>
            <Spacer />
            <HStack spacing={3} flexWrap="wrap">
              <Select
                value={bulkTargetList}
                onChange={(event) => setBulkTargetList(event.target.value)}
                maxW="200px"
              >
                <option value="watched">Watched</option>
                <option value="want_to_watch">Want to Watch</option>
                <option value="undecided">Undecided</option>
                <option value="not_interested">Not Interested</option>
              </Select>
              {bulkTargetList === 'watched' && (
                <NumberInput
                  value={bulkScore}
                  min={1}
                  max={10}
                  onChange={(_, value) => setBulkScore(Number.isNaN(value) ? 1 : value)}
                  maxW="90px"
                >
                  <NumberInputField aria-label="Bulk rating" />
                </NumberInput>
              )}
              <Button
                colorScheme="blue"
                onClick={() => void handleBulkMove()}
                isDisabled={selectionCount === 0}
              >
                Apply
              </Button>
              <Button
                colorScheme="red"
                variant="outline"
                onClick={() => void handleBulkDelete()}
                isDisabled={selectionCount === 0}
              >
                Delete
              </Button>
            </HStack>
          </HStack>
        )}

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
              showSelection
              isSelected={selectedTitles.includes(movie.title)}
              onSelectionChange={(selected) => handleSelectTitle(movie.title, selected)}
            />
          ))}
        </SimpleGrid>

        {displayCount < filteredAndSortedMovies.length && (
          <Box ref={loadMoreRef} h="20px" mt={6} />
        )}
      </Stack>
    </Box>
  )
}
