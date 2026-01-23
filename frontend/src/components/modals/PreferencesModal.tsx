import React from 'react'
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Stack,
  Box,
  Heading,
  SimpleGrid,
  Checkbox,
  Textarea,
  Button,
  HStack,
  Text,
  Badge,
  Divider,
  FormControl,
  FormLabel,
  Switch,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
} from '@chakra-ui/react'
import type { Preferences, KeywordAnalysis } from '../../types'

interface PreferencesModalProps {
  isOpen: boolean
  onClose: () => void
  preferences: Preferences
  availableGenres: string[]
  keywordAnalysis: KeywordAnalysis
  sortedKeywords: string[]
  onToggleGenre: (genre: string) => void
  onToggleKeyword: (keyword: string) => void
  onCommentsChange: (comments: string) => void
  onSurpriseLevelChange: (value: number) => void
  onAvoidRepeatGenreChange: (value: boolean) => void
  onRemoveMoreLike: (title: string) => void
  onRemoveLessLike: (title: string) => void
  onRemoveHiddenGenre: (genre: string) => void
  onRemoveHiddenActor: (actor: string) => void
  onRemoveHiddenDirector: (director: string) => void
  onSave: () => void
}

export const PreferencesModal: React.FC<PreferencesModalProps> = ({
  isOpen,
  onClose,
  preferences,
  availableGenres,
  keywordAnalysis,
  sortedKeywords,
  onToggleGenre,
  onToggleKeyword,
  onCommentsChange,
  onSurpriseLevelChange,
  onAvoidRepeatGenreChange,
  onRemoveMoreLike,
  onRemoveLessLike,
  onRemoveHiddenGenre,
  onRemoveHiddenActor,
  onRemoveHiddenDirector,
  onSave,
}) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      size="xl"
    >
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Movie Preferences</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <Stack spacing={4}>
            <Box>
              <Heading size="sm" mb={4}>Genres</Heading>
              <SimpleGrid columns={3} spacing={2}>
                {availableGenres?.map(genre => (
                  <Checkbox
                    key={genre}
                    isChecked={preferences.genres.includes(genre)}
                    onChange={() => onToggleGenre(genre)}
                  >
                    {genre}
                  </Checkbox>
                ))}
              </SimpleGrid>
            </Box>

            <Divider my={4} />

            <Box>
              <Heading size="sm" mb={4}>Additional Comments</Heading>
              <Textarea
                value={preferences.comments || ''}
                onChange={(e) => onCommentsChange(e.target.value)}
                placeholder="Add any specific preferences or requirements for movie suggestions..."
                size="sm"
                resize="vertical"
                mb={4}
              />
            </Box>

            <Box>
              <Heading size="sm" mb={3}>Diversity Controls</Heading>
              <Stack spacing={4}>
                <FormControl>
                  <FormLabel fontSize="sm">Surprise vs Safe</FormLabel>
                  <HStack spacing={3}>
                    <Text fontSize="xs" color="gray.500">Safe</Text>
                    <Slider
                      value={preferences.surprise_level ?? 50}
                      onChange={onSurpriseLevelChange}
                      min={0}
                      max={100}
                      step={5}
                      flex="1"
                      colorScheme="purple"
                    >
                      <SliderTrack>
                        <SliderFilledTrack />
                      </SliderTrack>
                      <SliderThumb />
                    </Slider>
                    <Text fontSize="xs" color="gray.500">Surprise</Text>
                  </HStack>
                </FormControl>
                <FormControl display="flex" alignItems="center" justifyContent="space-between">
                  <FormLabel fontSize="sm" mb="0">Avoid repeating genres</FormLabel>
                  <Switch
                    isChecked={preferences.avoid_repeat_genre ?? false}
                    onChange={(e) => onAvoidRepeatGenreChange(e.target.checked)}
                    colorScheme="purple"
                  />
                </FormControl>
              </Stack>
            </Box>

            <Box>
              <Heading size="sm" mb={4}>Common Keywords</Heading>
              <SimpleGrid columns={3} spacing={2}>
                {sortedKeywords.map((keyword: string) => (
                  <Checkbox
                    key={keyword}
                    isChecked={preferences.keywords.includes(keyword)}
                    onChange={() => onToggleKeyword(keyword)}
                  >
                    <HStack>
                      <Text>{keyword}</Text>
                      <Badge colorScheme={keywordAnalysis.liked[keyword] ? 'green' : 'red'}>
                        {(keywordAnalysis.liked[keyword] || keywordAnalysis.disliked[keyword])}
                      </Badge>
                    </HStack>
                  </Checkbox>
                ))}
              </SimpleGrid>
            </Box>

            <Box>
              <Heading size="sm" mb={3}>More / Less Like This</Heading>
              <Stack spacing={3}>
                <Box>
                  <Text fontSize="xs" color="gray.500" mb={2}>More like these titles</Text>
                  <Wrap>
                    {(preferences.more_like_titles || []).length === 0 && (
                      <Text fontSize="xs" color="gray.400">No boosts yet.</Text>
                    )}
                    {(preferences.more_like_titles || []).map((title) => (
                      <WrapItem key={title}>
                        <Tag colorScheme="green" variant="subtle">
                          <TagLabel>{title}</TagLabel>
                          <TagCloseButton onClick={() => onRemoveMoreLike(title)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </Box>
                <Box>
                  <Text fontSize="xs" color="gray.500" mb={2}>Less like these titles</Text>
                  <Wrap>
                    {(preferences.less_like_titles || []).length === 0 && (
                      <Text fontSize="xs" color="gray.400">No reductions yet.</Text>
                    )}
                    {(preferences.less_like_titles || []).map((title) => (
                      <WrapItem key={title}>
                        <Tag colorScheme="red" variant="subtle">
                          <TagLabel>{title}</TagLabel>
                          <TagCloseButton onClick={() => onRemoveLessLike(title)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </Box>
              </Stack>
            </Box>

            <Box>
              <Heading size="sm" mb={3}>Hidden Items</Heading>
              <Stack spacing={3}>
                <Box>
                  <Text fontSize="xs" color="gray.500" mb={2}>Hidden genres / keywords</Text>
                  <Wrap>
                    {(preferences.hidden_genres || []).length === 0 && (
                      <Text fontSize="xs" color="gray.400">No hidden genres.</Text>
                    )}
                    {(preferences.hidden_genres || []).map((genre) => (
                      <WrapItem key={genre}>
                        <Tag colorScheme="purple" variant="subtle">
                          <TagLabel>{genre}</TagLabel>
                          <TagCloseButton onClick={() => onRemoveHiddenGenre(genre)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </Box>
                <Box>
                  <Text fontSize="xs" color="gray.500" mb={2}>Hidden directors</Text>
                  <Wrap>
                    {(preferences.hidden_directors || []).length === 0 && (
                      <Text fontSize="xs" color="gray.400">No hidden directors.</Text>
                    )}
                    {(preferences.hidden_directors || []).map((director) => (
                      <WrapItem key={director}>
                        <Tag colorScheme="blue" variant="subtle">
                          <TagLabel>{director}</TagLabel>
                          <TagCloseButton onClick={() => onRemoveHiddenDirector(director)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </Box>
                <Box>
                  <Text fontSize="xs" color="gray.500" mb={2}>Hidden actors</Text>
                  <Wrap>
                    {(preferences.hidden_actors || []).length === 0 && (
                      <Text fontSize="xs" color="gray.400">No hidden actors.</Text>
                    )}
                    {(preferences.hidden_actors || []).map((actor) => (
                      <WrapItem key={actor}>
                        <Tag colorScheme="orange" variant="subtle">
                          <TagLabel>{actor}</TagLabel>
                          <TagCloseButton onClick={() => onRemoveHiddenActor(actor)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </Box>
              </Stack>
            </Box>

            <Button
              colorScheme="blue"
              onClick={onSave}
              mt={4}
            >
              Save Preferences
            </Button>
          </Stack>
        </ModalBody>
      </ModalContent>
    </Modal>
  )
}
