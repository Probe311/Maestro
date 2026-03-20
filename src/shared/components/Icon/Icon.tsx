import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';

export interface IconProps {
  icon: IconDefinition;
  className?: string;
  size?: 'xs' | 'sm' | 'lg' | 'xl' | '2x' | '1x' | '2xs' | '2xl' | '3x' | '4x' | '5x' | '6x' | '7x' | '8x' | '9x' | '10x';
  spin?: boolean;
  pulse?: boolean;
  flip?: 'horizontal' | 'vertical' | 'both';
  rotation?: 90 | 180 | 270;
  fixedWidth?: boolean;
  inverse?: boolean;
  listItem?: boolean;
  swapOpacity?: boolean;
  border?: boolean;
  pull?: 'left' | 'right';
  transform?: string | object;
  mask?: IconDefinition;
  symbol?: string | boolean;
}

/**
 * Composant Icon wrapper pour FontAwesome Pro 7
 * 
 * Pour utiliser ce composant, importez d'abord l'icône depuis les packages Pro :
 * 
 * @example
 * import { faHome, faUser } from '@fortawesome/pro-solid-svg-icons';
 * 
 * <Icon icon={faHome} />
 * <Icon icon={faUser} size="lg" className="text-blue-500" />
 */
export default function Icon({ 
  icon,
  className = '', 
  size,
  spin = false,
  pulse = false,
  flip,
  rotation,
  fixedWidth = false,
  inverse = false,
  listItem = false,
  swapOpacity = false,
  border = false,
  pull,
  transform,
  mask,
  symbol,
}: IconProps) {
  return (
    <FontAwesomeIcon 
      icon={icon}
      className={className}
      size={size}
      spin={spin}
      pulse={pulse}
      flip={flip}
      rotation={rotation}
      fixedWidth={fixedWidth}
      inverse={inverse}
      listItem={listItem}
      swapOpacity={swapOpacity}
      border={border}
      pull={pull}
      transform={transform}
      mask={mask}
      symbol={symbol}
    />
  );
}

