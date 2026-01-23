import React from 'react'
import {
  HStack,
  Heading,
  Button,
  IconButton,
  Tooltip,
  useColorMode,
  Stack,
} from '@chakra-ui/react'
import { MoonIcon, SunIcon } from '@chakra-ui/icons'

interface HeaderProps {
  onOpenAddMovie: () => void
  onOpenPreferences: () => void
  onGetSuggestion: () => void
}

export const Header: React.FC<HeaderProps> = ({
  onOpenAddMovie,
  onOpenPreferences,
  onGetSuggestion,
}) => {
  const { colorMode, toggleColorMode } = useColorMode()

  return (
    <Stack direction={{ base: 'column', lg: 'row' }} justify="space-between" w="full" spacing={{ base: 4, lg: 6 }}>
      <HStack spacing={4}>
        <Heading size={{ base: 'md', md: 'lg' }}>Movie Tracker</Heading>
        <Tooltip label={`Switch to ${colorMode === 'light' ? 'dark' : 'light'} mode`}>
          <IconButton
            aria-label="Toggle color mode"
            icon={colorMode === 'light' ? <MoonIcon /> : <SunIcon />}
            onClick={toggleColorMode}
            variant="ghost"
          />
        </Tooltip>
      </HStack>
      <Stack direction={{ base: 'column', sm: 'row' }} spacing={2} w={{ base: 'full', lg: 'auto' }}>
        <Button colorScheme="purple" onClick={onGetSuggestion} w={{ base: 'full', sm: 'auto' }}>
          Get AI Suggestion
        </Button>
        <Button colorScheme="teal" onClick={onOpenPreferences} w={{ base: 'full', sm: 'auto' }}>
          Preferences
        </Button>
        <Button colorScheme="blue" onClick={onOpenAddMovie} w={{ base: 'full', sm: 'auto' }}>
          Add Movie
        </Button>
      </Stack>
    </Stack>
  )
}
