// Reference page: copy this pattern when wiring other pages to the API.
import { Link } from 'react-router-dom';
import PageHeader from '@/components/common/PageHeader';
import Loader from '@/components/ui/Loader';
import ErrorMessage from '@/components/ui/ErrorMessage';
import EmptyState from '@/components/ui/EmptyState';
import { useFetch } from '@/hooks/useFetch';
import { newsApi } from '../newsApi';

export default function NewsPage() {
  const { data, loading, error } = useFetch(() => newsApi.list(), []);

  return (
    <section>
      <PageHeader title="News and Media" description="FR-07" />
      {loading && <Loader />}
      {error && <ErrorMessage error={error} />}
      {data?.length === 0 && <EmptyState />}
      {data?.map((item) => (
        <article key={item.id}>
          <Link to={`/news/${item.id}`}>{item.title}</Link>
        </article>
      ))}
    </section>
  );
}
