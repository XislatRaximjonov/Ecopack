import { NextIntlClientProvider } from 'next-intl';
import { render } from '@testing-library/react';
import uz from '../../messages/uz.json';
import ru from '../../messages/ru.json';

export function renderIntl(ui: React.ReactElement, locale: 'uz' | 'ru' = 'uz') {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === 'uz' ? uz : ru}>
      {ui}
    </NextIntlClientProvider>,
  );
}
