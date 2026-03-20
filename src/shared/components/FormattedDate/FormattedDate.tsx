import { formatDate } from '../../utils/dateUtils';

export interface FormattedDateProps {
  date: Date | string;
  format?: string;
  className?: string;
}

export default function FormattedDate({
  date,
  format = 'dd/MM/yyyy',
  className = '',
}: FormattedDateProps) {
  return (
    <span className={className}>
      {formatDate(date, format)}
    </span>
  );
}

