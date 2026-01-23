import React from 'react'
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Stack,
  Text,
  Button,
  HStack,
  Circle,
  useColorModeValue,
} from '@chakra-ui/react'

interface RatingModalProps {
  isOpen: boolean
  onClose: () => void
  ratingScore: number
  onScoreChange: (score: number) => void
  onSave: () => void
}

export const RatingModal: React.FC<RatingModalProps> = ({
  isOpen,
  onClose,
  ratingScore,
  onScoreChange,
  onSave,
}) => {
  const focusRing = useColorModeValue('0 0 0 3px rgba(66, 153, 225, 0.6)', '0 0 0 3px rgba(144, 205, 244, 0.6)')

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Rate Movie</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <Stack spacing={4}>
            <Text>How would you rate this movie?</Text>
            <HStack spacing={1} justify="center">
              {[...Array(11)].map((_, i) => (
                <Circle
                  key={i}
                  size="32px"
                  bg={i <= ratingScore ? "blue.500" : "gray.200"}
                  cursor="pointer"
                  as="button"
                  type="button"
                  aria-label={`Rate this movie ${i} out of 10`}
                  onClick={() => onScoreChange(i)}
                  _hover={{ transform: 'scale(1.2)', transition: '0.2s' }}
                  _focusVisible={{ boxShadow: focusRing }}
                />
              ))}
            </HStack>
            <Text textAlign="center" fontSize="lg" fontWeight="bold">
              {ratingScore}/10
            </Text>
            <Button
              colorScheme="blue"
              onClick={onSave}
            >
              Save Rating
            </Button>
          </Stack>
        </ModalBody>
      </ModalContent>
    </Modal>
  )
}
