import { useState, useEffect } from 'react';
import { Announcement } from '../../../shared/types';
import { AnnouncementService } from '../services/announcementService';
import { SearchBar } from '../../../shared/components/SearchBar';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Card } from '../../../shared/components/Card';
import { Badge } from '../../../shared/components/Badge';
import { EmptyState } from '../../../shared/components/EmptyState';

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [filteredAnnouncements, setFilteredAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadAnnouncements();
  }, []);

  useEffect(() => {
    filterAnnouncements();
  }, [announcements, searchQuery]);

  const loadAnnouncements = () => {
    setIsLoading(true);
    const data = AnnouncementService.getAll();
    setAnnouncements(data);
    setIsLoading(false);
  };

  const filterAnnouncements = () => {
    let filtered = announcements;

    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d6844b91-864b-4dde-bcc7-fa256bdcdc2e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AnnouncementsPage.tsx:32',message:'filterAnnouncements entry',data:{announcementsCount:announcements.length,searchQuery,hasSearchQuery:!!searchQuery},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'C'})}).catch(()=>{});
    // #endregion

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = announcements.filter(a =>
        a.title.toLowerCase().includes(lowerQuery) ||
        a.content.toLowerCase().includes(lowerQuery)
      );
      // #region agent log
      fetch('http://127.0.0.1:7245/ingest/d6844b91-864b-4dde-bcc7-fa256bdcdc2e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AnnouncementsPage.tsx:38',message:'Search results after fix',data:{announcementsCount:announcements.length,filteredCount:filtered.length,searchQuery},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
    }

    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d6844b91-864b-4dde-bcc7-fa256bdcdc2e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AnnouncementsPage.tsx:42',message:'filterAnnouncements exit',data:{filteredCount:filtered.length},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'C'})}).catch(()=>{});
    // #endregion

    setFilteredAnnouncements(filtered);
  };

  const getPriorityBadge = (priority: 'low' | 'medium' | 'high') => {
    const variants = {
      high: 'error' as const,
      medium: 'warning' as const,
      low: 'info' as const,
    };

    const labels = {
      high: 'Priorité haute',
      medium: 'Priorité moyenne',
      low: 'Priorité basse',
    };

    return <Badge variant={variants[priority]}>{labels[priority]}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="fas fa-spinner fa-spin text-primary-500 text-4xl" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Annonces"
        subtitle="Gestion des annonces et communications"
        action={{
          label: 'Nouvelle annonce',
          icon: 'fa-plus',
          onClick: () => {},
          variant: 'primary'
        }}
      />

      <div className="mt-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 max-w-md">
            <SearchBar
              onSearch={setSearchQuery}
              placeholder="Rechercher une annonce..."
            />
          </div>
        </div>

        {filteredAnnouncements.length === 0 ? (
          <EmptyState
            icon="fa-bullhorn"
            title="Aucune annonce"
            description="Aucune annonce n'a été créée pour le moment."
          />
        ) : (
          <div className="space-y-4">
            {filteredAnnouncements.map((announcement) => (
              <Card key={announcement.id} hover>
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">{announcement.title}</h3>
                  <div className="flex items-center gap-2">
                    {getPriorityBadge(announcement.priority)}
                    {announcement.isActive ? (
                      <Badge variant="success">Active</Badge>
                    ) : (
                      <Badge variant="gray">Inactive</Badge>
                    )}
                  </div>
                </div>

                <p className="text-gray-700 mb-4">{announcement.content}</p>

                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div>
                    <i className="fas fa-calendar mr-1"></i>
                    {new Date(announcement.startDate).toLocaleDateString('fr-FR')}
                  </div>
                  {announcement.endDate && (
                    <div>
                      <i className="fas fa-calendar-times mr-1"></i>
                      Jusqu'au {new Date(announcement.endDate).toLocaleDateString('fr-FR')}
                    </div>
                  )}
                  <div>
                    <i className="fas fa-users mr-1"></i>
                    {announcement.targetAudience === 'all' ? 'Tous' : announcement.targetAudience}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

