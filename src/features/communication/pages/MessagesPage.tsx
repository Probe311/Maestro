import { useState, useEffect, useCallback } from 'react';
import { Message } from '../../../shared/types';
import { MessageService } from '../services/messageService';
import { useAuthStore } from '../../../shared/store/authStore';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Tabs } from '../../../shared/components/Tabs';
import { Card } from '../../../shared/components/Card';
import { Badge } from '../../../shared/components/Badge';
import { EmptyState } from '../../../shared/components/EmptyState';

export default function MessagesPage() {
  const { user } = useAuthStore();
  const [receivedMessages, setReceivedMessages] = useState<Message[]>([]);
  const [sentMessages, setSentMessages] = useState<Message[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('received');

  // #region agent log
  const loadMessages = useCallback(() => {
    if (!user) {
      fetch('http://127.0.0.1:7245/ingest/d6844b91-864b-4dde-bcc7-fa256bdcdc2e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MessagesPage.tsx:27',message:'loadMessages called without user',data:{hasUser:false},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
      return;
    }

    fetch('http://127.0.0.1:7245/ingest/d6844b91-864b-4dde-bcc7-fa256bdcdc2e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MessagesPage.tsx:26',message:'loadMessages entry post-fix',data:{userId:user.id},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'B'})}).catch(()=>{});

    setIsLoading(true);
    const received = MessageService.getReceived(user.id);
    const sent = MessageService.getSent(user.id);
    const unread = MessageService.getUnread(user.id);

    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d6844b91-864b-4dde-bcc7-fa256bdcdc2e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MessagesPage.tsx:34',message:'Messages structure check post-fix',data:{receivedCount:received.length,sentCount:sent.length,unreadCount:unread.length,firstReceivedHasSender:received[0]?.sender!==undefined,firstReceivedHasSenderId:received[0]?.senderId!==undefined,firstReceivedSenderName:received[0]?.sender?.firstName||'N/A',firstSentHasRecipients:sent[0]?.recipients!==undefined,firstSentHasRecipientIds:sent[0]?.recipientIds!==undefined,firstSentRecipientsCount:sent[0]?.recipients?.length||0},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    setReceivedMessages(received);
    setSentMessages(sent);
    setUnreadCount(unread.length);
    setIsLoading(false);

    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d6844b91-864b-4dde-bcc7-fa256bdcdc2e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MessagesPage.tsx:42',message:'loadMessages exit',data:{unreadCount:unread.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
  }, [user]);
  // #endregion

  useEffect(() => {
    if (user) {
      loadMessages();
    }
  }, [user, loadMessages]);

  const handleMarkAsRead = (messageId: string) => {
    if (!user) return;
    MessageService.markAsRead(messageId, user.id);
    loadMessages();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <i className="fas fa-spinner fa-spin text-primary-500 text-4xl" />
      </div>
    );
  }

  const tabs = [
    { 
      id: 'received', 
      label: unreadCount > 0 ? `Reçus (${unreadCount})` : 'Reçus', 
      icon: 'fa-inbox', 
      content: (
        receivedMessages.length === 0 ? (
          <EmptyState
            icon="fa-inbox"
            title="Aucun message reçu"
            description="Vous n'avez reçu aucun message pour le moment."
          />
        ) : (
          <div className="space-y-4">
            {receivedMessages.map((message) => {
              // #region agent log
              if (!message.sender) {
                fetch('http://127.0.0.1:7245/ingest/d6844b91-864b-4dde-bcc7-fa256bdcdc2e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MessagesPage.tsx:70',message:'Missing sender object',data:{messageId:message.id,hasSenderId:!!message.senderId,senderId:message.senderId},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
              }
              // #endregion
              return (
              <Card
                key={message.id}
                hover
                onClick={() => handleMarkAsRead(message.id)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{message.subject}</h3>
                      {message.status !== 'read' && (
                        <Badge variant="info" size="sm">Non lu</Badge>
                      )}
                      {message.isImportant && (
                        <Badge variant="error" size="sm">Important</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mb-2">
                      De : {message.sender?.firstName || 'Inconnu'} {message.sender?.lastName || ''}
                    </p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(message.createdAt).toLocaleDateString('fr-FR')}
                  </div>
                </div>
                <p className="text-gray-700 line-clamp-2">{message.content}</p>
              </Card>
              );
            })}
          </div>
        )
      )
    },
    { 
      id: 'sent', 
      label: 'Envoyés', 
      icon: 'fa-paper-plane',
      content: (
        sentMessages.length === 0 ? (
          <EmptyState
            icon="fa-paper-plane"
            title="Aucun message envoyé"
            description="Vous n'avez envoyé aucun message pour le moment."
          />
        ) : (
          <div className="space-y-4">
            {sentMessages.map((message) => {
              // #region agent log
              if (!message.recipients || message.recipients.length === 0) {
                fetch('http://127.0.0.1:7245/ingest/d6844b91-864b-4dde-bcc7-fa256bdcdc2e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'MessagesPage.tsx:118',message:'Missing recipients array',data:{messageId:message.id,hasRecipientIds:!!message.recipientIds,recipientIdsCount:message.recipientIds?.length||0},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
              }
              // #endregion
              return (
              <Card key={message.id} hover>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{message.subject}</h3>
                      {message.isImportant && (
                        <Badge variant="error" size="sm">Important</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mb-2">
                      À : {message.recipients?.map(r => `${r.firstName} ${r.lastName}`).join(', ') || 'Aucun destinataire'}
                    </p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(message.createdAt).toLocaleDateString('fr-FR')}
                  </div>
                </div>
                <p className="text-gray-700 line-clamp-2">{message.content}</p>
                <div className="mt-2">
                  <Badge variant={message.status === 'read' ? 'success' : 'info'} size="sm">
                    {message.status === 'read' ? 'Lu' : 'Non lu'}
                  </Badge>
                </div>
              </Card>
              );
            })}
          </div>
        )
      )
    },
  ];

  return (
    <div>
      <PageHeader
        title="Messages"
        subtitle="Messagerie interne"
        action={{
          label: 'Nouveau message',
          icon: 'fa-plus',
          onClick: () => {},
          variant: 'primary'
        }}
      />

      <div className="mt-6">
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      </div>
    </div>
  );
}

