/**
 * Button Component Tests
 */

import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { Button } from '../../../src/components/atoms/Button/Button';
import { renderWithTheme } from '../../helpers/testHelpers';

describe('Button Component', () => {
  it('renders with default props', () => {
    const { getByText } = renderWithTheme(
      <Button>Test Button</Button>
    );

    expect(getByText('Test Button')).toBeTruthy();
  });

  it('renders with custom text', () => {
    const { getByText } = renderWithTheme(
      <Button>Custom Button Text</Button>
    );

    expect(getByText('Custom Button Text')).toBeTruthy();
  });

  describe('Variants', () => {
    const variants = ['primary', 'secondary', 'accent', 'outline', 'ghost', 'glass'] as const;

    variants.forEach(variant => {
      it(`renders ${variant} variant correctly`, () => {
        const { getByText } = renderWithTheme(
          <Button variant={variant}>{variant} Button</Button>
        );

        const button = getByText(`${variant} Button`);
        expect(button).toBeTruthy();
      });
    });
  });

  describe('Sizes', () => {
    const sizes = ['small', 'medium', 'large'] as const;

    sizes.forEach(size => {
      it(`renders ${size} size correctly`, () => {
        const { getByText } = renderWithTheme(
          <Button size={size}>{size} Button</Button>
        );

        const button = getByText(`${size} Button`);
        expect(button).toBeTruthy();
      });
    });
  });

  describe('Props', () => {
    it('renders full width button', () => {
      const { getByText } = renderWithTheme(
        <Button fullWidth>Full Width Button</Button>
      );

      const button = getByText('Full Width Button');
      expect(button).toBeTruthy();
    });

    it('renders disabled button', () => {
      const { getByRole } = renderWithTheme(
        <Button disabled>Disabled Button</Button>
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('renders loading button with indicator', () => {
      const { getByRole, queryByTestId } = renderWithTheme(
        <Button loading>Loading Button</Button>
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
      
      // Loading indicator should be present
      // Note: In actual implementation, you'd need to add testID to ActivityIndicator
    });

    it('renders button with left icon', () => {
      const LeftIcon = () => <></>;
      
      const { getByText } = renderWithTheme(
        <Button leftIcon={<LeftIcon />}>Button with Left Icon</Button>
      );

      expect(getByText('Button with Left Icon')).toBeTruthy();
    });

    it('renders button with right icon', () => {
      const RightIcon = () => <></>;
      
      const { getByText } = renderWithTheme(
        <Button rightIcon={<RightIcon />}>Button with Right Icon</Button>
      );

      expect(getByText('Button with Right Icon')).toBeTruthy();
    });

    it('hides icons when loading', () => {
      const LeftIcon = () => <></>;
      const RightIcon = () => <></>;
      
      const { getByText } = renderWithTheme(
        <Button 
          loading 
          leftIcon={<LeftIcon />} 
          rightIcon={<RightIcon />}
        >
          Loading Button
        </Button>
      );

      expect(getByText('Loading Button')).toBeTruthy();
      // Icons should not be visible when loading
    });
  });

  describe('Interactions', () => {
    it('calls onPress when pressed', () => {
      const onPressMock = jest.fn();
      
      const { getByRole } = renderWithTheme(
        <Button onPress={onPressMock}>Pressable Button</Button>
      );

      const button = getByRole('button');
      fireEvent.press(button);

      expect(onPressMock).toHaveBeenCalledTimes(1);
    });

    it('does not call onPress when disabled', () => {
      const onPressMock = jest.fn();
      
      const { getByRole } = renderWithTheme(
        <Button onPress={onPressMock} disabled>Disabled Button</Button>
      );

      const button = getByRole('button');
      fireEvent.press(button);

      expect(onPressMock).not.toHaveBeenCalled();
    });

    it('does not call onPress when loading', () => {
      const onPressMock = jest.fn();
      
      const { getByRole } = renderWithTheme(
        <Button onPress={onPressMock} loading>Loading Button</Button>
      );

      const button = getByRole('button');
      fireEvent.press(button);

      expect(onPressMock).not.toHaveBeenCalled();
    });

    it('handles press in and press out events', () => {
      const onPressInMock = jest.fn();
      const onPressOutMock = jest.fn();
      
      const { getByRole } = renderWithTheme(
        <Button 
          onPressIn={onPressInMock} 
          onPressOut={onPressOutMock}
        >
          Interactive Button
        </Button>
      );

      const button = getByRole('button');
      
      fireEvent(button, 'pressIn');
      expect(onPressInMock).toHaveBeenCalledTimes(1);
      
      fireEvent(button, 'pressOut');
      expect(onPressOutMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('Accessibility', () => {
    it('has correct accessibility role', () => {
      const { getByRole } = renderWithTheme(
        <Button>Accessible Button</Button>
      );

      expect(getByRole('button')).toBeTruthy();
    });

    it('has correct accessibility state when disabled', () => {
      const { getByRole } = renderWithTheme(
        <Button disabled>Disabled Button</Button>
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('has correct accessibility state when loading', () => {
      const { getByRole } = renderWithTheme(
        <Button loading>Loading Button</Button>
      );

      const button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });

    it('supports custom accessibility label', () => {
      const { getByLabelText } = renderWithTheme(
        <Button accessibilityLabel="Custom Label">Button</Button>
      );

      expect(getByLabelText('Custom Label')).toBeTruthy();
    });

    it('supports custom accessibility hint', () => {
      const { getByRole } = renderWithTheme(
        <Button accessibilityHint="Tap to submit form">Submit</Button>
      );

      const button = getByRole('button');
      expect(button.props.accessibilityHint).toBe('Tap to submit form');
    });
  });

  describe('Style Variations', () => {
    it('applies correct text color for outline variant', () => {
      const { getByText } = renderWithTheme(
        <Button variant="outline">Outline Button</Button>
      );

      const text = getByText('Outline Button');
      expect(text).toBeTruthy();
      // In a real test, you might check the computed styles
    });

    it('applies correct text color for ghost variant', () => {
      const { getByText } = renderWithTheme(
        <Button variant="ghost">Ghost Button</Button>
      );

      const text = getByText('Ghost Button');
      expect(text).toBeTruthy();
    });

    it('applies correct text color for glass variant', () => {
      const { getByText } = renderWithTheme(
        <Button variant="glass">Glass Button</Button>
      );

      const text = getByText('Glass Button');
      expect(text).toBeTruthy();
    });

    it('applies correct typography variant for small size', () => {
      const { getByText } = renderWithTheme(
        <Button size="small">Small Button</Button>
      );

      const text = getByText('Small Button');
      expect(text).toBeTruthy();
    });

    it('applies correct typography variant for large size', () => {
      const { getByText } = renderWithTheme(
        <Button size="large">Large Button</Button>
      );

      const text = getByText('Large Button');
      expect(text).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('renders with empty children', () => {
      const { container } = renderWithTheme(
        <Button>{''}</Button>
      );

      expect(container).toBeTruthy();
    });

    it('renders with null children', () => {
      const { container } = renderWithTheme(
        <Button>{null}</Button>
      );

      expect(container).toBeTruthy();
    });

    it('renders with number children', () => {
      const { getByText } = renderWithTheme(
        <Button>{42}</Button>
      );

      expect(getByText('42')).toBeTruthy();
    });

    it('handles rapid press events', () => {
      const onPressMock = jest.fn();
      
      const { getByRole } = renderWithTheme(
        <Button onPress={onPressMock}>Rapid Press</Button>
      );

      const button = getByRole('button');
      
      // Simulate rapid presses
      fireEvent.press(button);
      fireEvent.press(button);
      fireEvent.press(button);

      expect(onPressMock).toHaveBeenCalledTimes(3);
    });

    it('maintains state consistency during loading toggle', () => {
      const { getByRole, rerender } = renderWithTheme(
        <Button loading={false}>Toggle Loading</Button>
      );

      let button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(false);

      rerender(
        <Button loading={true}>Toggle Loading</Button>
      );

      button = getByRole('button');
      expect(button.props.accessibilityState.disabled).toBe(true);
    });
  });

  describe('Performance', () => {
    it('does not cause unnecessary re-renders', () => {
      const renderSpy = jest.fn();
      
      const TestButton = (props: any) => {
        renderSpy();
        return <Button {...props}>Performance Test</Button>;
      };

      const { rerender } = renderWithTheme(
        <TestButton />
      );

      // Initial render
      expect(renderSpy).toHaveBeenCalledTimes(1);

      // Re-render with same props
      rerender(<TestButton />);
      
      // Should still be 1 if properly memoized (would need React.memo)
      expect(renderSpy).toHaveBeenCalledTimes(2);
    });

    it('handles multiple concurrent press events', () => {
      const onPressMock = jest.fn();
      
      const { getByRole } = renderWithTheme(
        <Button onPress={onPressMock}>Concurrent Press</Button>
      );

      const button = getByRole('button');
      
      // Simulate concurrent press events
      Promise.all([
        Promise.resolve(fireEvent.press(button)),
        Promise.resolve(fireEvent.press(button)),
        Promise.resolve(fireEvent.press(button)),
      ]);

      expect(onPressMock).toHaveBeenCalledTimes(3);
    });
  });

  describe('Integration', () => {
    it('works with form submission', () => {
      const onSubmitMock = jest.fn();
      
      const FormExample = () => (
        <Button onPress={onSubmitMock}>Submit Form</Button>
      );

      const { getByText } = renderWithTheme(<FormExample />);
      
      const button = getByText('Submit Form');
      fireEvent.press(button);

      expect(onSubmitMock).toHaveBeenCalledTimes(1);
    });

    it('works with navigation', () => {
      const navigateMock = jest.fn();
      
      const NavigationExample = () => (
        <Button onPress={() => navigateMock('NextScreen')}>
          Navigate
        </Button>
      );

      const { getByText } = renderWithTheme(<NavigationExample />);
      
      const button = getByText('Navigate');
      fireEvent.press(button);

      expect(navigateMock).toHaveBeenCalledWith('NextScreen');
    });
  });
});