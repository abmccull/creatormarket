import React, { useState } from 'react';
import styled from 'styled-components';
import { Typography } from '../../atoms/Typography/Typography';
import { colors } from '../../../theme/colors';
import { theme } from '../../../theme';

export interface FAQItem {
  question: string;
  answer: string;
}

export interface FAQProps {
  items: FAQItem[];
  title?: string;
}

const FAQContainer = styled.section`
  max-width: 800px;
  margin: 0 auto;
`;

const TitleContainer = styled.div`
  text-align: center;
  margin-bottom: ${theme.spacing['2xl']}px;
`;

const FAQList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.md}px;
`;

const FAQItemContainer = styled.div<{ isOpen: boolean }>`
  border: 1px solid ${colors.border};
  border-radius: ${theme.borderRadius.lg}px;
  background: ${colors.background};
  transition: all 0.3s ease;
  overflow: hidden;

  ${({ isOpen }) => isOpen && `
    border-color: ${colors.primary};
    box-shadow: 0 4px 20px ${colors.primary}15;
  `}

  &:hover {
    border-color: ${colors.primary};
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  }
`;

const QuestionContainer = styled.button`
  width: 100%;
  padding: ${theme.spacing.lg}px;
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${theme.spacing.md}px;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: ${colors.backgroundSecondary};
  }

  &:focus {
    outline: none;
    background-color: ${colors.backgroundSecondary};
  }
`;

const QuestionText = styled.div`
  flex: 1;
`;

const ExpandIcon = styled.div<{ isOpen: boolean }>`
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${colors.primary};
  color: ${colors.textInverse};
  border-radius: 50%;
  font-size: 14px;
  font-weight: bold;
  transition: transform 0.3s ease;
  flex-shrink: 0;

  ${({ isOpen }) => isOpen && `
    transform: rotate(45deg);
  `}
`;

const AnswerContainer = styled.div<{ isOpen: boolean }>`
  padding: 0 ${theme.spacing.lg}px;
  max-height: ${({ isOpen }) => isOpen ? '500px' : '0'};
  overflow: hidden;
  transition: all 0.3s ease;
`;

const AnswerContent = styled.div<{ isOpen: boolean }>`
  padding-bottom: ${({ isOpen }) => isOpen ? theme.spacing.lg : 0}px;
  border-top: 1px solid ${colors.border};
  margin-top: ${({ isOpen }) => isOpen ? theme.spacing.lg : 0}px;
  transition: all 0.3s ease;
  line-height: 1.6;
`;

const FAQItemComponent: React.FC<{ item: FAQItem; isOpen: boolean; onToggle: () => void }> = ({
  item,
  isOpen,
  onToggle
}) => {
  return (
    <FAQItemContainer isOpen={isOpen}>
      <QuestionContainer onClick={onToggle} aria-expanded={isOpen}>
        <QuestionText>
          <Typography variant="h6" color="text">
            {item.question}
          </Typography>
        </QuestionText>
        <ExpandIcon isOpen={isOpen}>
          +
        </ExpandIcon>
      </QuestionContainer>
      
      <AnswerContainer isOpen={isOpen}>
        <AnswerContent isOpen={isOpen}>
          <Typography variant="body1" color="textSecondary">
            {item.answer}
          </Typography>
        </AnswerContent>
      </AnswerContainer>
    </FAQItemContainer>
  );
};

export const FAQ: React.FC<FAQProps> = ({ items, title = "Frequently Asked Questions" }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <FAQContainer>
      <TitleContainer>
        <Typography variant="h2" color="text">
          {title}
        </Typography>
      </TitleContainer>

      <FAQList>
        {items.map((item, index) => (
          <FAQItemComponent
            key={index}
            item={item}
            isOpen={openIndex === index}
            onToggle={() => handleToggle(index)}
          />
        ))}
      </FAQList>
    </FAQContainer>
  );
};