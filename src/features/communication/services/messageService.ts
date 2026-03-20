import { Message, MessageTemplate, MessageStatus, MessageType } from '../../../shared/types';
import { StorageService } from '../../../shared/services/storageService';
import { UserManagementService } from '../../admin/services/userManagementService';

export class MessageService {
  private static readonly STORAGE_KEY = 'messages';
  private static readonly TEMPLATES_STORAGE_KEY = 'messageTemplates';

  /**
   * Peuple les objets sender et recipients à partir des IDs
   */
  private static populateMessageUsers(message: Message): Message {
    const users = UserManagementService.getAll();
    
    // Peupler le sender
    let sender: User | undefined = message.senderId ? users.find(u => u.id === message.senderId) : undefined;
    
    // Si le sender n'est pas trouvé mais qu'il existe déjà dans le message, le garder
    if (!sender && message.sender) {
      sender = message.sender;
    }
    
    // Si toujours pas de sender, créer un objet User par défaut pour éviter les erreurs
    if (!sender && message.senderId) {
      sender = {
        id: message.senderId,
        email: '',
        password: '',
        firstName: 'Utilisateur',
        lastName: 'Inconnu',
        role: 'user' as any,
        isActive: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }
    
    // Peupler les recipients
    const recipients: User[] = message.recipientIds
      ? message.recipientIds
          .map(id => users.find(u => u.id === id))
          .filter((u): u is User => u !== undefined)
      : [];

    return {
      ...message,
      sender: sender || message.sender,
      recipients: recipients.length > 0 ? recipients : (message.recipients || []),
    };
  }

  /**
   * Récupère tous les messages
   */
  static getAll(): Message[] {
    const messages = StorageService.get<Message[]>(this.STORAGE_KEY) || [];
    return messages.map(m => {
      const message = {
        ...m,
        createdAt: m.createdAt instanceof Date ? m.createdAt : new Date(m.createdAt),
        updatedAt: m.updatedAt instanceof Date ? m.updatedAt : new Date(m.updatedAt),
        readAt: m.readAt ? (m.readAt instanceof Date ? m.readAt : new Date(m.readAt)) : undefined,
        sentAt: m.sentAt ? (m.sentAt instanceof Date ? m.sentAt : new Date(m.sentAt)) : undefined,
      };
      return this.populateMessageUsers(message);
    });
  }

  /**
   * Récupère un message par ID
   */
  static getById(id: string): Message | null {
    const messages = StorageService.get<Message[]>(this.STORAGE_KEY) || [];
    const message = messages.find((m) => m.id === id);
    if (!message) return null;
    
    const populated = {
      ...message,
      createdAt: message.createdAt instanceof Date ? message.createdAt : new Date(message.createdAt),
      updatedAt: message.updatedAt instanceof Date ? message.updatedAt : new Date(message.updatedAt),
      readAt: message.readAt ? (message.readAt instanceof Date ? message.readAt : new Date(message.readAt)) : undefined,
      sentAt: message.sentAt ? (message.sentAt instanceof Date ? message.sentAt : new Date(message.sentAt)) : undefined,
    };
    return this.populateMessageUsers(populated);
  }

  /**
   * Récupère les messages reçus par un utilisateur
   */
  static getReceived(userId: string): Message[] {
    const all = this.getAll();
    const filtered = all.filter(m => m.recipientIds.includes(userId));
    // #region agent log
    if (filtered.length > 0) {
      const first = filtered[0];
      fetch('http://127.0.0.1:7245/ingest/d6844b91-864b-4dde-bcc7-fa256bdcdc2e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'messageService.ts:74',message:'getReceived result structure post-fix',data:{count:filtered.length,hasSender:first.sender!==undefined,hasSenderId:first.senderId!==undefined,hasRecipients:first.recipients!==undefined,hasRecipientIds:first.recipientIds!==undefined,senderFirstName:first.sender?.firstName||'N/A'},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'A'})}).catch(()=>{});
    }
    // #endregion
    return filtered;
  }

  /**
   * Récupère les messages envoyés par un utilisateur
   */
  static getSent(userId: string): Message[] {
    const all = this.getAll();
    const filtered = all.filter(m => m.senderId === userId);
    // #region agent log
    if (filtered.length > 0) {
      const first = filtered[0];
      fetch('http://127.0.0.1:7245/ingest/d6844b91-864b-4dde-bcc7-fa256bdcdc2e',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'messageService.ts:89',message:'getSent result structure post-fix',data:{count:filtered.length,hasSender:first.sender!==undefined,hasSenderId:first.senderId!==undefined,hasRecipients:first.recipients!==undefined,hasRecipientIds:first.recipientIds!==undefined,recipientsCount:first.recipients?.length||0},timestamp:Date.now(),sessionId:'debug-session',runId:'post-fix',hypothesisId:'A'})}).catch(()=>{});
    }
    // #endregion
    return filtered;
  }

  /**
   * Récupère les messages non lus d'un utilisateur
   */
  static getUnread(userId: string): Message[] {
    return this.getReceived(userId).filter(m => m.status !== MessageStatus.READ);
  }

  /**
   * Crée un nouveau message
   */
  static create(messageData: Omit<Message, 'id' | 'createdAt' | 'updatedAt' | 'sender' | 'recipients' | 'status' | 'sentAt'>): Message {
    // Récupérer les messages bruts (sans objets peuplés) pour la sauvegarde
    const messages = StorageService.get<Message[]>(this.STORAGE_KEY) || [];

    const newMessage: Message = {
      ...messageData,
      id: Math.random().toString(36).substring(2, 15),
      status: MessageStatus.DRAFT,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    messages.push(newMessage);
    StorageService.set(this.STORAGE_KEY, messages);
    
    // Retourner le message avec les objets peuplés
    return this.populateMessageUsers(newMessage);
  }

  /**
   * Envoie un message
   */
  static send(messageId: string): Message | null {
    const message = this.getById(messageId);
    if (!message) return null;

    // Récupérer les messages bruts (sans objets peuplés) pour la sauvegarde
    const messages = StorageService.get<Message[]>(this.STORAGE_KEY) || [];
    const index = messages.findIndex(m => m.id === messageId);
    if (index >= 0) {
      // Mettre à jour seulement les champs nécessaires, sans les objets peuplés
      messages[index] = {
        ...messages[index],
        status: MessageStatus.SENT,
        sentAt: new Date(),
        updatedAt: new Date(),
      };
      StorageService.set(this.STORAGE_KEY, messages);
    }

    // Retourner le message avec les objets peuplés
    return this.getById(messageId);
  }

  /**
   * Marque un message comme lu
   */
  static markAsRead(messageId: string, userId: string): Message | null {
    const message = this.getById(messageId);
    if (!message || !message.recipientIds.includes(userId)) return null;

    // Récupérer les messages bruts (sans objets peuplés) pour la sauvegarde
    const messages = StorageService.get<Message[]>(this.STORAGE_KEY) || [];
    const index = messages.findIndex(m => m.id === messageId);
    if (index >= 0) {
      // Mettre à jour seulement les champs nécessaires, sans les objets peuplés
      messages[index] = {
        ...messages[index],
        status: MessageStatus.READ,
        readAt: new Date(),
        updatedAt: new Date(),
      };
      StorageService.set(this.STORAGE_KEY, messages);
    }

    // Retourner le message avec les objets peuplés
    return this.getById(messageId);
  }

  /**
   * Met à jour un message
   */
  static update(id: string, updates: Partial<Message>): Message | null {
    // Récupérer les messages bruts (sans objets peuplés) pour la sauvegarde
    const messages = StorageService.get<Message[]>(this.STORAGE_KEY) || [];
    const index = messages.findIndex((m) => m.id === id);
    
    if (index === -1) return null;

    const updatedMessage: Message = {
      ...messages[index],
      ...updates,
      id,
      updatedAt: new Date(),
    };

    messages[index] = updatedMessage;
    StorageService.set(this.STORAGE_KEY, messages);
    
    // Retourner le message avec les objets peuplés
    return this.populateMessageUsers(updatedMessage);
  }

  /**
   * Supprime un message
   */
  static delete(id: string): boolean {
    const messages = this.getAll();
    const filtered = messages.filter((m) => m.id !== id);
    
    if (filtered.length === messages.length) return false;
    
    StorageService.set(this.STORAGE_KEY, filtered);
    return true;
  }

  /**
   * Récupère tous les templates
   */
  static getTemplates(): MessageTemplate[] {
    const templates = StorageService.get<MessageTemplate[]>(this.TEMPLATES_STORAGE_KEY) || [];
    return templates.map(t => ({
      ...t,
      createdAt: t.createdAt instanceof Date ? t.createdAt : new Date(t.createdAt),
      updatedAt: t.updatedAt instanceof Date ? t.updatedAt : new Date(t.updatedAt),
    }));
  }

  /**
   * Crée un template
   */
  static createTemplate(templateData: Omit<MessageTemplate, 'id' | 'createdAt' | 'updatedAt'>): MessageTemplate {
    const templates = this.getTemplates();

    const newTemplate: MessageTemplate = {
      ...templateData,
      id: Math.random().toString(36).substring(2, 15),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    templates.push(newTemplate);
    StorageService.set(this.TEMPLATES_STORAGE_KEY, templates);
    return newTemplate;
  }

  /**
   * Utilise un template pour créer un message
   */
  static createFromTemplate(templateId: string, variables: Record<string, string>): Omit<Message, 'id' | 'createdAt' | 'updatedAt' | 'sender' | 'recipients' | 'status' | 'sentAt'> {
    const template = this.getTemplates().find(t => t.id === templateId);
    if (!template) {
      throw new Error('Template introuvable');
    }

    let subject = template.subject;
    let content = template.content;

    // Remplacer les variables
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      subject = subject.replace(regex, value);
      content = content.replace(regex, value);
    });

    return {
      subject,
      content,
      type: template.type,
      targetAudience: template.targetAudience,
      senderId: '', // À remplir par l'appelant
      recipientIds: [], // À remplir par l'appelant
      isImportant: false,
      attachments: [],
    };
  }
}

