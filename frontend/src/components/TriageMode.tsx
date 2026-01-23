import { useEffect, useRef, useState, type PointerEvent } from 'react'
import {
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  Heading,
  HStack,
  Image,
  Kbd,
  Progress,
  Stack,
  Text,
  VStack,
} from '@chakra-ui/react'
import type { Movie } from '../types'
import { getPosterUrl } from '../utils/urls'

interface TriageModeProps {
  listName: string
  movies: Movie[]
  onUpdateMovie: (title: string, newList: string, newScore?: number) => void
  onDeleteMovie: (title: string) => void
  onMovieClick: (movie: Movie, listName: string) => void
}

const ratingOptions = Array.from({ length: 10 }, (_, i) => i + 1)

const isTypingTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) {
    return false
  }
  const tagName = target.tagName.toLowerCase()
  return tagName === 'input' || tagName === 'textarea' || target.isContentEditable
}

export const TriageMode = ({
  listName,
  movies,
  onUpdateMovie,
  onDeleteMovie,
  onMovieClick,
}: TriageModeProps) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [rating, setRating] = useState(7)
  const pointerStart = useRef<{ x: number; y: number } | null>(null)

  const currentMovie = movies[currentIndex]

  useEffect(() => {
    if (currentIndex >= movies.length) {
      setCurrentIndex(0)
    }
  }, [currentIndex, movies.length])

  useEffect(() => {
    if (currentMovie) {
      setRating(currentMovie.score ?? 7)
    }
  }, [currentMovie])

  const handleAdvance = (action: 'watched' | 'want_to_watch' | 'not_interested' | 'undecided') => {
    if (movies.length === 0) {
      setCurrentIndex(0)
      return
    }
    if (action === 'undecided') {
      setCurrentIndex((prev) => (movies.length <= 1 ? 0 : (prev + 1) % movies.length))
      return
    }
    setCurrentIndex((prev) => (prev >= movies.length - 1 ? 0 : prev))
  }

  const handleAction = (action: 'watched' | 'want_to_watch' | 'not_interested' | 'undecided') => {
    if (!currentMovie) {
      return
    }
    const score = action === 'watched' ? rating : undefined
    onUpdateMovie(currentMovie.title, action, score)
    handleAdvance(action)
  }

  const handleDetails = () => {
    if (!currentMovie) {
      return
    }
    onMovieClick(currentMovie, listName)
  }

  const handleDelete = () => {
    if (!currentMovie) {
      return
    }
    onDeleteMovie(currentMovie.title)
    handleAdvance('not_interested')
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointerStart.current = { x: event.clientX, y: event.clientY }
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointerStart.current || !currentMovie) {
      return
    }
    const deltaX = event.clientX - pointerStart.current.x
    const deltaY = event.clientY - pointerStart.current.y
    pointerStart.current = null
    const threshold = 120

    if (Math.abs(deltaX) < threshold && Math.abs(deltaY) < threshold) {
      return
    }

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      handleAction(deltaX > 0 ? 'want_to_watch' : 'not_interested')
    } else {
      handleAction(deltaY < 0 ? 'watched' : 'undecided')
    }
  }

  useEffect(() => {
    if (!currentMovie) {
      return
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) {
        return
      }
      const key = event.key.toLowerCase()
      if (key === 'w' || key === 'arrowright') {
        handleAction('want_to_watch')
      } else if (key === 'n' || key === 'arrowleft') {
        handleAction('not_interested')
      } else if (key === 's' || key === 'arrowup') {
        handleAction('watched')
      } else if (key === 'u' || key === 'arrowdown') {
        handleAction('undecided')
      } else if (key === 'd') {
        handleDetails()
      } else if (key === 'backspace') {
        handleDelete()
      } else if (/^\d$/.test(key)) {
        const numeric = parseInt(key, 10)
        setRating(numeric === 0 ? 10 : numeric)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentMovie, listName, movies.length, onDeleteMovie, onMovieClick, onUpdateMovie, rating])

  if (!currentMovie) {
    return (
      <Box py={10}>
        <VStack spacing={3}>
          <Heading size="md">Triage complete</Heading>
          <Text color="gray.500">No movies left in this list.</Text>
        </VStack>
      </Box>
    )
  }

  return (
    <Stack spacing={6}>
      <HStack justify="space-between">
        <HStack spacing={2}>
          <Badge colorScheme="purple">Triage Mode</Badge>
          <Text color="gray.600">
            {currentIndex + 1} / {movies.length}
          </Text>
        </HStack>
        <HStack spacing={3}>
          <Text color="gray.500">Keys</Text>
          <HStack spacing={1}>
            <Kbd>S</Kbd>
            <Text>Seen</Text>
          </HStack>
          <HStack spacing={1}>
            <Kbd>W</Kbd>
            <Text>Want</Text>
          </HStack>
          <HStack spacing={1}>
            <Kbd>N</Kbd>
            <Text>Nope</Text>
          </HStack>
          <HStack spacing={1}>
            <Kbd>U</Kbd>
            <Text>Undecided</Text>
          </HStack>
          <HStack spacing={1}>
            <Kbd>D</Kbd>
            <Text>Details</Text>
          </HStack>
        </HStack>
      </HStack>

      <Progress value={((currentIndex + 1) / movies.length) * 100} size="sm" colorScheme="purple" />

      <Card onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
        <CardBody>
          <Stack direction={{ base: 'column', md: 'row' }} spacing={6}>
            <Box flexShrink={0}>
              <Image
                src={getPosterUrl(currentMovie.title)}
                alt={currentMovie.title}
                w={{ base: '100%', md: '240px' }}
                h={{ base: '360px', md: '360px' }}
                objectFit="cover"
                borderRadius="lg"
                fallbackSrc="https://via.placeholder.com/240x360?text=No+Poster"
                onClick={handleDetails}
                cursor="pointer"
              />
            </Box>
            <Stack spacing={4} flex={1}>
              <Stack spacing={2}>
                <Heading size="lg">{currentMovie.title}</Heading>
                <Text color="gray.600">{currentMovie.description || 'No description available.'}</Text>
              </Stack>
              <HStack spacing={2} flexWrap="wrap">
                {currentMovie.keywords?.map((keyword) => (
                  <Badge key={keyword} colorScheme="purple" variant="subtle">
                    {keyword}
                  </Badge>
                ))}
              </HStack>

              <Stack spacing={2}>
                <Text fontWeight="semibold">Rate (1-10)</Text>
                <HStack spacing={1} flexWrap="wrap">
                  {ratingOptions.map((value) => (
                    <Button
                      key={value}
                      size="sm"
                      variant={value === rating ? 'solid' : 'outline'}
                      colorScheme={value >= 7 ? 'green' : value >= 4 ? 'blue' : 'red'}
                      onClick={() => setRating(value)}
                    >
                      {value}
                    </Button>
                  ))}
                </HStack>
              </Stack>

              <HStack spacing={3} flexWrap="wrap">
                <Button colorScheme="green" onClick={() => handleAction('watched')}>
                  Seen
                </Button>
                <Button colorScheme="blue" onClick={() => handleAction('want_to_watch')}>
                  Want
                </Button>
                <Button colorScheme="red" variant="outline" onClick={() => handleAction('not_interested')}>
                  Nope
                </Button>
                <Button colorScheme="yellow" variant="outline" onClick={() => handleAction('undecided')}>
                  Undecided
                </Button>
                <Button variant="ghost" onClick={handleDetails}>
                  Details
                </Button>
                <Button variant="ghost" colorScheme="red" onClick={handleDelete}>
                  Delete
                </Button>
              </HStack>
            </Stack>
          </Stack>
        </CardBody>
      </Card>
    </Stack>
  )
}
