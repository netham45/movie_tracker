import React from 'react'
import {
  Stack,
  HStack,
  Wrap,
  WrapItem,
  InputGroup,
  InputLeftElement,
  Input,
  Select,
  Button,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuOptionGroup,
  MenuItemOption,
  Portal,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Text,
} from '@chakra-ui/react'
import { SearchIcon, ChevronDownIcon } from '@chakra-ui/icons'
import { MovieFilters } from '../types'

interface SearchFilterSortProps {
  filters: MovieFilters
  onFiltersChange: (updates: Partial<MovieFilters>) => void
  onClearFilters: () => void
  availableGenres: string[]
  sortOrder: 'title' | 'date' | 'score'
  sortDirection: 'asc' | 'desc'
  onSortChange: (order: 'title' | 'date' | 'score', direction: 'asc' | 'desc') => void
}

export const SearchFilterSort: React.FC<SearchFilterSortProps> = ({
  filters,
  onFiltersChange,
  onClearFilters,
  availableGenres,
  sortOrder,
  sortDirection,
  onSortChange,
}) => {
  const includeLabel = filters.includeGenres.length
    ? `Include genres (${filters.includeGenres.length})`
    : 'Include genres'
  const excludeLabel = filters.excludeGenres.length
    ? `Exclude genres (${filters.excludeGenres.length})`
    : 'Exclude genres'

  const handleNumberChange = (key: keyof MovieFilters) => (_value: string, valueNumber: number) => {
    onFiltersChange({ [key]: Number.isNaN(valueNumber) ? null : valueNumber } as Partial<MovieFilters>)
  }

  const handleIncludeGenresChange = (value: string | string[]) => {
    const selected = Array.isArray(value) ? value : [value]
    onFiltersChange({
      includeGenres: selected,
      excludeGenres: filters.excludeGenres.filter(genre => !selected.includes(genre)),
    })
  }

  const handleExcludeGenresChange = (value: string | string[]) => {
    const selected = Array.isArray(value) ? value : [value]
    onFiltersChange({
      excludeGenres: selected,
      includeGenres: filters.includeGenres.filter(genre => !selected.includes(genre)),
    })
  }

  return (
    <Stack spacing={4} mb={8}>
      <Stack direction={{ base: 'column', md: 'row' }} spacing={4} align="center">
        <InputGroup flex={1}>
          <InputLeftElement pointerEvents="none">
            <SearchIcon color="gray.300" />
          </InputLeftElement>
          <Input
            placeholder="Search by title, actor, or director..."
            value={filters.searchQuery}
            onChange={(e) => onFiltersChange({ searchQuery: e.target.value })}
          />
        </InputGroup>

        <Select
          value={filters.searchField}
          onChange={(e) => onFiltersChange({ searchField: e.target.value as MovieFilters['searchField'] })}
          maxW={{ base: 'full', md: '220px' }}
        >
          <option value="all">Search in: All</option>
          <option value="title">Title only</option>
          <option value="actor">Actors</option>
          <option value="director">Directors</option>
        </Select>

        <Menu>
          <MenuButton as={Button} rightIcon={<ChevronDownIcon />} variant="outline">
            Sort by: {sortOrder.charAt(0).toUpperCase() + sortOrder.slice(1)}
          </MenuButton>
          <Portal>
            <MenuList>
              <MenuItem onClick={() => {
                if (sortOrder === 'title') {
                  onSortChange('title', sortDirection === 'asc' ? 'desc' : 'asc')
                } else {
                  onSortChange('title', 'asc')
                }
              }}>
                Title {sortOrder === 'title' && (sortDirection === 'asc' ? '↑' : '↓')}
              </MenuItem>
              <MenuItem onClick={() => {
                if (sortOrder === 'date') {
                  onSortChange('date', sortDirection === 'asc' ? 'desc' : 'asc')
                } else {
                  onSortChange('date', 'desc')
                }
              }}>
                Date Added {sortOrder === 'date' && (sortDirection === 'asc' ? '↑' : '↓')}
              </MenuItem>
              <MenuItem onClick={() => {
                if (sortOrder === 'score') {
                  onSortChange('score', sortDirection === 'asc' ? 'desc' : 'asc')
                } else {
                  onSortChange('score', 'desc')
                }
              }}>
                Rating {sortOrder === 'score' && (sortDirection === 'asc' ? '↑' : '↓')}
              </MenuItem>
            </MenuList>
          </Portal>
        </Menu>
      </Stack>

      <Wrap spacing={4} align="center">
        <WrapItem>
          <Menu closeOnSelect={false}>
            <MenuButton as={Button} variant="outline">
              {includeLabel}
            </MenuButton>
            <Portal>
              <MenuList maxH="300px" overflowY="auto">
                <MenuOptionGroup
                  type="checkbox"
                  value={filters.includeGenres}
                  onChange={handleIncludeGenresChange}
                >
                  {availableGenres?.map((genre) => (
                    <MenuItemOption key={genre} value={genre}>
                      {genre}
                    </MenuItemOption>
                  ))}
                </MenuOptionGroup>
              </MenuList>
            </Portal>
          </Menu>
        </WrapItem>

        <WrapItem>
          <Menu closeOnSelect={false}>
            <MenuButton as={Button} variant="outline" colorScheme="red">
              {excludeLabel}
            </MenuButton>
            <Portal>
              <MenuList maxH="300px" overflowY="auto">
                <MenuOptionGroup
                  type="checkbox"
                  value={filters.excludeGenres}
                  onChange={handleExcludeGenresChange}
                >
                  {availableGenres?.map((genre) => (
                    <MenuItemOption key={genre} value={genre}>
                      {genre}
                    </MenuItemOption>
                  ))}
                </MenuOptionGroup>
              </MenuList>
            </Portal>
          </Menu>
        </WrapItem>

        <WrapItem>
          <HStack spacing={2}>
            <Text fontSize="sm" color="gray.500">Year</Text>
            <NumberInput
              value={filters.yearMin ?? ''}
              onChange={handleNumberChange('yearMin')}
              min={1900}
              max={2100}
              w="90px"
            >
              <NumberInputField placeholder="Min" />
              <NumberInputStepper>
                <NumberIncrementStepper />
                <NumberDecrementStepper />
              </NumberInputStepper>
            </NumberInput>
            <NumberInput
              value={filters.yearMax ?? ''}
              onChange={handleNumberChange('yearMax')}
              min={1900}
              max={2100}
              w="90px"
            >
              <NumberInputField placeholder="Max" />
              <NumberInputStepper>
                <NumberIncrementStepper />
                <NumberDecrementStepper />
              </NumberInputStepper>
            </NumberInput>
          </HStack>
        </WrapItem>

        <WrapItem>
          <HStack spacing={2}>
            <Text fontSize="sm" color="gray.500">Runtime</Text>
            <NumberInput
              value={filters.runtimeMin ?? ''}
              onChange={handleNumberChange('runtimeMin')}
              min={40}
              max={400}
              w="90px"
            >
              <NumberInputField placeholder="Min" />
              <NumberInputStepper>
                <NumberIncrementStepper />
                <NumberDecrementStepper />
              </NumberInputStepper>
            </NumberInput>
            <NumberInput
              value={filters.runtimeMax ?? ''}
              onChange={handleNumberChange('runtimeMax')}
              min={40}
              max={400}
              w="90px"
            >
              <NumberInputField placeholder="Max" />
              <NumberInputStepper>
                <NumberIncrementStepper />
                <NumberDecrementStepper />
              </NumberInputStepper>
            </NumberInput>
          </HStack>
        </WrapItem>

        <WrapItem>
          <Input
            placeholder="Language (e.g., English)"
            value={filters.language}
            onChange={(e) => onFiltersChange({ language: e.target.value })}
            maxW="220px"
          />
        </WrapItem>

        <WrapItem>
          <HStack spacing={2}>
            <Text fontSize="sm" color="gray.500">Min rating</Text>
            <NumberInput
              value={filters.minRating ?? ''}
              onChange={handleNumberChange('minRating')}
              min={0}
              max={10}
              w="90px"
            >
              <NumberInputField placeholder="0-10" />
              <NumberInputStepper>
                <NumberIncrementStepper />
                <NumberDecrementStepper />
              </NumberInputStepper>
            </NumberInput>
          </HStack>
        </WrapItem>

        <WrapItem>
          <Button variant="ghost" onClick={onClearFilters}>
            Clear filters
          </Button>
        </WrapItem>
      </Wrap>
    </Stack>
  )
}
