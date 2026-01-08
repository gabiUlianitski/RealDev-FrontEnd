import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  MessageSquare, 
  Send, 
  Share2, 
  Building2, 
  TrendingUp, 
  Briefcase,
  Search,
  Mail,
  Phone,
  MapPin,
  Loader2,
  Inbox,
  Clock,
  Circle,
  Users,
  ArrowLeft,
  MessageCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { marketplace, projects as projectsApi } from '@/lib/api';
import { formatDistanceToNow, isValid, parseISO } from 'date-fns';

// Safe date formatting helper
const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '';
  try {
    const date = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
    if (!isValid(date)) return '';
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return '';
  }
};

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  role: string;
  company?: string;
  investment_range?: string;
  specialization?: string;
  projects_completed?: number;
  current_projects?: number;
  avatar_url?: string;
}

interface Project {
  id: string;
  name: string;
  status: string;
}

interface MessageThread {
  thread_id: string;
  subject: string;
  message_count: number;
  unread_count: number;
  last_message_at: string;
  last_message: string;
  last_sender: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

interface ThreadMessage {
  id: string;
  sender_id: string;
  recipient_id: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
  thread_id: string;
  parent_id?: string;
  is_own_message: boolean;
  sender: {
    name: string;
    email: string;
    role: string;
  };
}

interface ContactCardProps {
  contact: User;
  type: 'investor' | 'broker' | 'developer';
  showShareProject?: boolean;
  onSendMessage: (contact: User) => void;
  onShareProject?: (contact: User) => void;
}

function ContactCard({ contact, type, showShareProject = false, onSendMessage, onShareProject }: ContactCardProps) {
  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  };

  const getTypeIcon = () => {
    switch (type) {
      case 'investor': return <TrendingUp className="h-4 w-4" />;
      case 'broker': return <Briefcase className="h-4 w-4" />;
      case 'developer': return <Building2 className="h-4 w-4" />;
    }
  };

  const getTypeColor = () => {
    switch (type) {
      case 'investor': return 'bg-green-500';
      case 'broker': return 'bg-blue-500';
      case 'developer': return 'bg-purple-500';
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={contact.avatar_url || undefined} />
            <AvatarFallback className={getTypeColor()}>{getInitials(contact.name)}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold truncate">{contact.name || 'Unknown'}</h3>
              <Badge variant="outline" className="flex items-center gap-1 text-xs">
                {getTypeIcon()}
                <span className="capitalize">{type}</span>
              </Badge>
            </div>
            
            {contact.company && (
              <p className="text-sm font-medium text-primary mb-1">{contact.company}</p>
            )}
            
            <div className="space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="h-3 w-3" />
                <span className="truncate">{contact.email}</span>
              </div>
              {contact.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-3 w-3" />
                  <span>{contact.phone}</span>
                </div>
              )}
              {contact.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-3 w-3" />
                  <span>{contact.location}</span>
                </div>
              )}
            </div>

            {type === 'investor' && contact.investment_range && (
              <div className="mt-2">
                <Badge variant="secondary" className="text-xs">
                  Investment: {contact.investment_range}
                </Badge>
              </div>
            )}
            {type === 'broker' && contact.specialization && (
              <div className="mt-2">
                <Badge variant="secondary" className="text-xs">
                  {contact.specialization}
                </Badge>
              </div>
            )}
            {type === 'developer' && (contact.projects_completed !== undefined || contact.current_projects !== undefined) && (
              <div className="mt-2 flex gap-2 flex-wrap">
                {contact.projects_completed !== undefined && (
                  <Badge variant="secondary" className="text-xs">
                    {contact.projects_completed} Completed
                  </Badge>
                )}
                {contact.current_projects !== undefined && (
                  <Badge variant="outline" className="text-xs">
                    {contact.current_projects} Active
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 mt-4 pt-4 border-t">
          <Button 
            variant="default" 
            size="sm" 
            className="flex-1"
            onClick={() => onSendMessage(contact)}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Send Message
          </Button>
          {showShareProject && onShareProject && (
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={() => onShareProject(contact)}
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share Project
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface MessageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipient: User | null;
  recipientType: string;
  onMessageSent?: () => void;
}

function MessageDialog({ open, onOpenChange, recipient, recipientType, onMessageSent }: MessageDialogProps) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!subject.trim() || !message.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    if (!recipient) return;

    setSending(true);
    try {
      await marketplace.sendMessage(recipient.id, subject, message);
      toast.success(`Message sent to ${recipient.name}`);
      setSubject('');
      setMessage('');
      onOpenChange(false);
      onMessageSent?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Send Message
          </DialogTitle>
          <DialogDescription>
            Send a message to {recipient?.name} ({recipientType})
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              placeholder="Enter message subject..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              placeholder="Write your message here..."
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={sending}>
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ShareProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipient: User | null;
  recipientType: string;
  projects: Project[];
}

function ShareProjectDialog({ open, onOpenChange, recipient, recipientType, projects }: ShareProjectDialogProps) {
  const [selectedProject, setSelectedProject] = useState('');
  const [note, setNote] = useState('');
  const [sharing, setSharing] = useState(false);

  const handleShare = async () => {
    if (!selectedProject) {
      toast.error('Please select a project to share');
      return;
    }

    if (!recipient) return;

    setSharing(true);
    try {
      await marketplace.shareProject(recipient.id, selectedProject, note);
      const project = projects.find(p => p.id === selectedProject);
      toast.success(`Project "${project?.name}" shared with ${recipient.name}`);
      setSelectedProject('');
      setNote('');
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to share project');
    } finally {
      setSharing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Project
          </DialogTitle>
          <DialogDescription>
            Share a project with {recipient?.name} ({recipientType})
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="project">Select Project</Label>
            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a project to share" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      <span>{project.name}</span>
                      <Badge variant="outline" className="text-xs ml-2">
                        {project.status}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="note">Add a Note (Optional)</Label>
            <Textarea
              id="note"
              placeholder="Add a personal note about this project..."
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleShare} disabled={sharing || !selectedProject}>
            {sharing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sharing...
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4 mr-2" />
                Share Project
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Thread Conversation View
interface ThreadViewProps {
  thread: MessageThread;
  onBack: () => void;
  onRefresh: () => void;
}

function ThreadView({ thread, onBack, onRefresh }: ThreadViewProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ThreadMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadMessages();
  }, [thread.thread_id]);

  const loadMessages = async () => {
    setLoading(true);
    try {
      const res = await marketplace.getThreadMessages(thread.thread_id);
      setMessages(res.data || []);
    } catch (error) {
      console.error('Failed to load thread:', error);
      toast.error('Failed to load conversation');
    } finally {
      setLoading(false);
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) {
      toast.error('Please write a message');
      return;
    }

    // Find the other participant to reply to
    const otherParticipant = messages.find(m => m.sender_id !== user?.id);
    if (!otherParticipant) {
      toast.error('Cannot find recipient');
      return;
    }

    setSending(true);
    try {
      await marketplace.sendMessage(
        otherParticipant.sender_id,
        thread.subject,
        replyText,
        thread.thread_id,
        messages[messages.length - 1]?.id
      );
      setReplyText('');
      await loadMessages();
      onRefresh();
      toast.success('Reply sent');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  };

  return (
    <div className="flex flex-col h-[600px]">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
        <div className="flex-1">
          <h3 className="font-semibold">{thread.subject}</h3>
          <p className="text-sm text-muted-foreground">
            {thread.message_count} message{thread.message_count !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 py-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-4 pr-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.is_own_message ? 'flex-row-reverse' : ''}`}
              >
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarFallback className={msg.is_own_message ? 'bg-primary text-primary-foreground' : 'bg-muted'}>
                    {getInitials(msg.sender?.name || 'U')}
                  </AvatarFallback>
                </Avatar>
                <div className={`flex-1 max-w-[80%] ${msg.is_own_message ? 'text-right' : ''}`}>
                  <div className="flex items-center gap-2 mb-1">
                    {!msg.is_own_message && (
                      <span className="text-sm font-medium">{msg.sender?.name}</span>
                    )}
                    {msg.is_own_message && (
                      <span className="text-sm font-medium text-muted-foreground ml-auto">You</span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {formatDate(msg.created_at)}
                    </span>
                  </div>
                  <div
                    className={`inline-block rounded-lg px-4 py-2 ${
                      msg.is_own_message
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-sm">{msg.message}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Reply Input */}
      <div className="pt-4 border-t">
        <div className="flex gap-2">
          <Textarea
            placeholder="Type your reply..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            rows={2}
            className="flex-1 resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendReply();
              }
            }}
          />
          <Button onClick={handleSendReply} disabled={sending || !replyText.trim()}>
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-1">Press Enter to send, Shift+Enter for new line</p>
      </div>
    </div>
  );
}

export default function Communications() {
  const { role, user } = useAuth();
  const [mainTab, setMainTab] = useState<'contacts' | 'inbox'>('contacts');
  const [searchTerm, setSearchTerm] = useState('');
  const [messageDialogOpen, setMessageDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<User | null>(null);
  const [selectedContactType, setSelectedContactType] = useState<string>('');
  const [selectedThread, setSelectedThread] = useState<MessageThread | null>(null);
  
  // Data from API
  const [investors, setInvestors] = useState<User[]>([]);
  const [brokers, setBrokers] = useState<User[]>([]);
  const [developers, setDevelopers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [threads, setThreads] = useState<MessageThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [threadsLoading, setThreadsLoading] = useState(false);

  // Fetch contacts on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (role === 'developer' || role === 'admin') {
          const [investorsRes, brokersRes, projectsRes] = await Promise.all([
            marketplace.getAllInvestors(),
            marketplace.getAllBrokers(),
            projectsApi.list(),
          ]);
          setInvestors(investorsRes.data || []);
          setBrokers(brokersRes.data || []);
          setProjects(projectsRes.data || []);
        } else if (role === 'investor') {
          const developersRes = await marketplace.getAllDevelopers();
          setDevelopers(developersRes.data || []);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
        toast.error('Failed to load contacts');
      } finally {
        setLoading(false);
      }
    };

    if (role) {
      fetchData();
    }
  }, [role]);

  // Fetch threads
  const fetchThreads = async () => {
    setThreadsLoading(true);
    try {
      const res = await marketplace.getMessages();
      setThreads(res.data || []);
    } catch (error) {
      console.error('Failed to fetch threads:', error);
      toast.error('Failed to load messages');
    } finally {
      setThreadsLoading(false);
    }
  };

  // Fetch threads when inbox tab is opened
  useEffect(() => {
    if (mainTab === 'inbox') {
      fetchThreads();
    }
  }, [mainTab]);

  const handleSendMessage = (contact: User, type: string) => {
    setSelectedContact(contact);
    setSelectedContactType(type);
    setMessageDialogOpen(true);
  };

  const handleShareProject = (contact: User, type: string) => {
    setSelectedContact(contact);
    setSelectedContactType(type);
    setShareDialogOpen(true);
  };

  const handleOpenThread = (thread: MessageThread) => {
    setSelectedThread(thread);
  };

  const filterContacts = (contacts: User[]) => {
    if (!searchTerm) return contacts;
    const term = searchTerm.toLowerCase();
    return contacts.filter(c => 
      c.name?.toLowerCase().includes(term) ||
      c.email?.toLowerCase().includes(term) ||
      c.location?.toLowerCase().includes(term) ||
      c.company?.toLowerCase().includes(term)
    );
  };

  const totalUnread = threads.reduce((sum, t) => sum + t.unread_count, 0);

  // Developer view
  const DeveloperContactsView = () => (
    <Tabs defaultValue="investors" className="w-full">
      <TabsList className="grid w-full grid-cols-2 max-w-md">
        <TabsTrigger value="investors" className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4" />
          Investors ({investors.length})
        </TabsTrigger>
        <TabsTrigger value="brokers" className="flex items-center gap-2">
          <Briefcase className="h-4 w-4" />
          Brokers ({brokers.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="investors" className="mt-6">
        {filterContacts(investors).length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filterContacts(investors).map((investor) => (
              <ContactCard
                key={investor.id}
                contact={investor}
                type="investor"
                showShareProject={true}
                onSendMessage={(c) => handleSendMessage(c, 'Investor')}
                onShareProject={(c) => handleShareProject(c, 'Investor')}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{searchTerm ? 'No investors found matching your search' : 'No investors available'}</p>
          </div>
        )}
      </TabsContent>

      <TabsContent value="brokers" className="mt-6">
        {filterContacts(brokers).length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filterContacts(brokers).map((broker) => (
              <ContactCard
                key={broker.id}
                contact={broker}
                type="broker"
                showShareProject={true}
                onSendMessage={(c) => handleSendMessage(c, 'Broker')}
                onShareProject={(c) => handleShareProject(c, 'Broker')}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{searchTerm ? 'No brokers found matching your search' : 'No brokers available'}</p>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );

  // Investor view
  const InvestorContactsView = () => (
    <div>
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Building2 className="h-5 w-5" />
        Developers ({developers.length})
      </h2>
      {filterContacts(developers).length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filterContacts(developers).map((developer) => (
            <ContactCard
              key={developer.id}
              contact={developer}
              type="developer"
              showShareProject={false}
              onSendMessage={(c) => handleSendMessage(c, 'Developer')}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>{searchTerm ? 'No developers found matching your search' : 'No developers available'}</p>
        </div>
      )}
    </div>
  );

  // Inbox View - Thread List
  const InboxView = () => (
    <div className="space-y-4">
      {threadsLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : threads.length > 0 ? (
        <div className="space-y-2">
          {threads.map((thread) => (
            <Card 
              key={thread.thread_id} 
              className={`cursor-pointer hover:shadow-md transition-shadow ${thread.unread_count > 0 ? 'border-primary bg-primary/5' : ''}`}
              onClick={() => handleOpenThread(thread)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    {thread.unread_count > 0 ? (
                      <Circle className="h-3 w-3 text-primary fill-primary" />
                    ) : (
                      <MessageCircle className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-semibold truncate ${thread.unread_count > 0 ? 'text-primary' : ''}`}>
                          {thread.subject}
                        </h3>
                        {thread.message_count > 1 && (
                          <Badge variant="secondary" className="text-xs">
                            {thread.message_count}
                          </Badge>
                        )}
                        {thread.unread_count > 0 && (
                          <Badge variant="destructive" className="text-xs">
                            {thread.unread_count} new
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(thread.last_message_at)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <span>{thread.last_sender?.name || 'Unknown'}</span>
                      {thread.last_sender?.role && (
                        <Badge variant="outline" className="text-xs capitalize">
                          {thread.last_sender.role}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {thread.last_message}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <Inbox className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No conversations yet</p>
          <p className="text-sm mt-1">Start a conversation from the Contacts tab</p>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Communication Services</h1>
          <p className="text-muted-foreground">
            {role === 'developer' 
              ? 'Connect with investors and brokers, share your projects'
              : 'Connect with developers and explore investment opportunities'
            }
          </p>
        </div>

        {/* Main Tabs */}
        <Tabs value={mainTab} onValueChange={(v) => { setMainTab(v as 'contacts' | 'inbox'); setSelectedThread(null); }} className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-sm">
            <TabsTrigger value="contacts" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Contacts
            </TabsTrigger>
            <TabsTrigger value="inbox" className="flex items-center gap-2">
              <Inbox className="h-4 w-4" />
              Inbox
              {totalUnread > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                  {totalUnread}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="contacts" className="mt-6">
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="relative max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, email, company, or location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardContent>
            </Card>
            {role === 'developer' || role === 'admin' ? <DeveloperContactsView /> : <InvestorContactsView />}
          </TabsContent>

          <TabsContent value="inbox" className="mt-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    {selectedThread ? 'Conversation' : 'Messages'}
                  </span>
                  {!selectedThread && (
                    <Button variant="outline" size="sm" onClick={fetchThreads}>
                      <Loader2 className={`h-4 w-4 mr-2 ${threadsLoading ? 'animate-spin' : ''}`} />
                      Refresh
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedThread ? (
                  <ThreadView 
                    thread={selectedThread} 
                    onBack={() => setSelectedThread(null)}
                    onRefresh={fetchThreads}
                  />
                ) : (
                  <InboxView />
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Dialogs */}
        <MessageDialog
          open={messageDialogOpen}
          onOpenChange={setMessageDialogOpen}
          recipient={selectedContact}
          recipientType={selectedContactType}
          onMessageSent={fetchThreads}
        />
        <ShareProjectDialog
          open={shareDialogOpen}
          onOpenChange={setShareDialogOpen}
          recipient={selectedContact}
          recipientType={selectedContactType}
          projects={projects}
        />
      </div>
    </DashboardLayout>
  );
}
