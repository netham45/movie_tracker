import React, { useState, useEffect } from 'react'
import {
  Box,
  HStack,
  VStack,
  Text,
  Image,
  SimpleGrid,
  Spinner,
  Heading,
  Tooltip,
  chakra,
  useColorModeValue,
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import { Suggestion } from '../types'
import { getPosterUrl } from '../utils/urls'
import { getRelatedMovie } from '../api/movies'

const ChakraBox = chakra(motion.div)

interface RelatedMoviesProps {
  movieTitle: string
  onMovieClick: (movie: Suggestion) => void
  itemVariants?: any
}

export const RelatedMovies: React.FC<RelatedMoviesProps> = ({
  movieTitle,
  onMovieClick,
  itemVariants,
}) => {
  const [relatedMovies, setRelatedMovies] = useState<Suggestion[]>([])
  const [isLoadingRelated, setIsLoadingRelated] = useState(true)
  const mutedText = useColorModeValue('gray.600', 'gray.400')
  const placeholderBg = useColorModeValue('gray.100', 'whiteAlpha.200')
  const focusRing = useColorModeValue('0 0 0 3px rgba(66, 153, 225, 0.6)', '0 0 0 3px rgba(144, 205, 244, 0.6)')

  useEffect(() => {
    let isMounted = true;

    const fetchRelated = async () => {
      try {
        setIsLoadingRelated(true);
        setRelatedMovies([]); // Reset on new fetch
        
        const suggestions: Suggestion[] = [];
        
        // Get 10 suggestions sequentially
        while (suggestions.length < 10) {
          if (!isMounted) break;

          try {
            // Get next suggestion, passing all previous titles
            const nextSuggestion = await getRelatedMovie(
              movieTitle,
              [movieTitle, ...suggestions.map(s => s.title)]
            );
            
            if (!isMounted) break;

            suggestions.push(nextSuggestion);
            // Update state as each suggestion comes in
            setRelatedMovies([...suggestions]);
          } catch (error) {
            console.error('Error fetching related movie:', error);
            // Break if we can't get more suggestions
            break;
          }
        }
      } catch (error) {
        console.error('Error fetching related movies:', error);
      } finally {
        if (isMounted) {
          setIsLoadingRelated(false);
        }
      }
    };

    fetchRelated();

    return () => {
      isMounted = false;
    };
  }, [movieTitle])

  return (
    <ChakraBox variants={itemVariants}>
      <Box>
        <HStack mb={4} align="center">
          <Heading size="md">Related Movies</Heading>
          {isLoadingRelated && (
            <HStack spacing={2}>
              <Spinner size="sm" />
              <Text fontSize="sm" color={mutedText}>Loading more suggestions...</Text>
            </HStack>
          )}
        </HStack>
        <SimpleGrid columns={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing={4}>
          {relatedMovies.map((movie) => (
            <Tooltip 
              key={movie.title}
              label={movie.description}
              placement="top"
              hasArrow
            >
              <Box
                as="button"
                type="button"
                textAlign="left"
                cursor="pointer" 
                onClick={() => onMovieClick(movie)}
                _hover={{ 
                  transform: 'scale(1.05)',
                  boxShadow: 'lg'
                }}
                _focusVisible={{ boxShadow: focusRing }}
                transition="all 0.2s"
                borderRadius="lg"
                overflow="hidden"
                aria-label={`View related movie ${movie.title}`}
              >
                <VStack spacing={2}>
                  <Image
                    src={getPosterUrl(movie.title)}
                    alt={`Poster for ${movie.title}`}
                    fallbackSrc="https://via.placeholder.com/150x225"
                    maxH="225px"
                    w="100%"
                    objectFit="cover"
                  />
                  <Text 
                    fontSize="sm" 
                    textAlign="center" 
                    noOfLines={2}
                    p={2}
                  >
                    {movie.title}
                  </Text>
                </VStack>
              </Box>
            </Tooltip>
          ))}
          {/* Add placeholder boxes while loading */}
          {isLoadingRelated && Array(10 - relatedMovies.length).fill(null).map((_, i) => (
            <Box
              key={`placeholder-${i}`}
              borderRadius="lg"
              overflow="hidden"
              boxShadow="sm"
            >
              <VStack spacing={2}>
                <Box
                  w="100%"
                  h="225px"
                  bg={placeholderBg}
                />
                <Box
                  w="100%"
                  h="20px"
                  bg={placeholderBg}
                  mx={2}
                  mb={2}
                />
              </VStack>
            </Box>
          ))}
        </SimpleGrid>
      </Box>
    </ChakraBox>
  )
}
