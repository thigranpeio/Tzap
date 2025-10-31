import React, { useContext, useEffect, useRef, useState } from "react";

import { useParams, useHistory } from "react-router-dom";

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  makeStyles,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@material-ui/core";
import ChatList from "./ChatList";
import ChatMessages from "./ChatMessages";
import { UsersFilter } from "../../components/UsersFilter";
import api from "../../services/api";
import { socketConnection } from "../../services/socket";

import { has, isObject } from "lodash";

import { AuthContext } from "../../context/Auth/AuthContext";
import withWidth, { isWidthUp } from "@material-ui/core/withWidth";

// Paleta de cores do WhatsApp para o tema moderno
const whatsappColors = {
  primary: "#075E54", // Verde Teal (cabeçalhos, ícones)
  secondary: "#128C7E", // Verde Teal mais claro
  background: "#ECE5DD", // Fundo claro para a área de chat (papel de parede)
  messageBgOutgoing: "#DCF8C6", // Fundo de mensagem enviada
  messageBgIncoming: "#FFFFFF", // Fundo de mensagem recebida
  textPrimary: "#1F2937", // Texto principal escuro
  textSecondary: "#6B7280", // Texto secundário (cinza)
  border: "#BFBFBF", // Bordas e divisores
  white: "#FFFFFF",
  lightGreen: "#25D366", // Para botões de ação
};

const useStyles = makeStyles((theme) => ({
  mainContainer: {
    display: "flex",
    flexDirection: "column",
    position: "relative",
    flex: 1,
    padding: theme.spacing(2),
    height: `calc(100vh - 64px)`, // Ajuste para ocupar a altura total da tela
    overflowY: "hidden",
    backgroundColor: whatsappColors.background, // Fundo geral do chat
    borderRadius: theme.spacing(1),
    boxShadow: "0px 2px 10px rgba(0, 0, 0, 0.05)",
  },
  gridContainer: {
    flex: 1,
    height: "100%",
    backgroundColor: whatsappColors.white, // Fundo branco para o container interno
    borderRadius: theme.spacing(1),
    overflow: "hidden",
  },
  gridItem: {
    height: "100%",
    borderRight: `1px solid ${whatsappColors.border}`, // Separador entre lista de chats e mensagens
    [theme.breakpoints.down("sm")]: {
      borderRight: "none",
      borderBottom: `1px solid ${whatsappColors.border}`,
    },
  },
  gridItemTab: {
    height: "calc(100% - 48px)", // Altura ajustada para Tabs
    width: "100%",
  },
  btnContainer: {
    textAlign: "right",
    padding: theme.spacing(1),
    backgroundColor: whatsappColors.white, // Fundo do container do botão
    borderBottom: `1px solid ${whatsappColors.border}`,
  },
  // Estilos para os botões
  buttonPrimary: {
    backgroundColor: whatsappColors.lightGreen,
    color: whatsappColors.white,
    "&:hover": {
      backgroundColor: whatsappColors.primary,
    },
  },
  dialogTitle: {
    backgroundColor: whatsappColors.primary,
    color: whatsappColors.white,
    "& h2": {
      color: whatsappColors.white,
    },
  },
  dialogActions: {
    padding: theme.spacing(2),
    justifyContent: "flex-end",
  },
  textField: {
    margin: theme.spacing(1, 0),
  },
  tabs: {
    backgroundColor: whatsappColors.white,
    borderBottom: `1px solid ${whatsappColors.border}`,
  },
  tab: {
    color: whatsappColors.textPrimary,
    "&.Mui-selected": {
      color: whatsappColors.primary,
    },
  },
}));

export function ChatModal({
  open,
  chat,
  type,
  handleClose,
  handleLoadNewChat,
}) {
  const classes = useStyles();
  const [users, setUsers] = useState([]);
  const [title, setTitle] = useState("");

  useEffect(() => {
    setTitle("");
    setUsers([]);
    if (type === "edit") {
      const userList = chat.users.map((u) => ({
        id: u.user.id,
        name: u.user.name,
      }));
      setUsers(userList);
      setTitle(chat.title);
    }
  }, [chat, open, type]);

  const handleSave = async () => {
    try {
      if (!title) {
        alert("Por favor, preencha o título da conversa.");
        return;
      }

      if (!users || users.length === 0) {
        alert("Por favor, selecione pelo menos um usuário.");
        return;
      }

      if (type === "edit") {
        await api.put(`/chats/${chat.id}`, {
          users,
          title,
        });
      } else {
        const { data } = await api.post("/chats", {
          users,
          title,
        });
        handleLoadNewChat(data);
      }
      handleClose();
    } catch (err) {
      console.error("Erro ao salvar chat:", err);
      alert("Ocorreu um erro ao salvar a conversa.");
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="chat-dialog-title"
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle id="chat-dialog-title" className={classes.dialogTitle}>
        <Typography variant="h6" style={{ color: whatsappColors.white }}>
          {type === "edit" ? "Editar Conversa" : "Nova Conversa"}
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        <Grid spacing={2} container>
          <Grid item xs={12}>
            <TextField
              label="Título da Conversa"
              placeholder="Título"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              variant="outlined"
              size="small"
              fullWidth
              className={classes.textField}
            />
          </Grid>
          <Grid item xs={12}>
            <UsersFilter
              onFiltered={(users) => setUsers(users)}
              initialUsers={users}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions className={classes.dialogActions}>
        <Button onClick={handleClose} color="primary">
          Fechar
        </Button>
        <Button onClick={handleSave} className={classes.buttonPrimary} variant="contained">
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function Chat(props) {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const history = useHistory();

  const [showDialog, setShowDialog] = useState(false);
  const [dialogType, setDialogType] = useState("new");
  const [currentChat, setCurrentChat] = useState({});
  const [chats, setChats] = useState([]);
  const [chatsPageInfo, setChatsPageInfo] = useState({ hasMore: false });
  const [messages, setMessages] = useState([]);
  const [messagesPageInfo, setMessagesPageInfo] = useState({ hasMore: false });
  const [messagesPage, setMessagesPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState(0);
  const isMounted = useRef(true);
  const scrollToBottomRef = useRef();
  const { id } = useParams();

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (isMounted.current) {
      findChats().then((data) => {
        const { records } = data;
        if (records.length > 0) {
          setChats(records);
          setChatsPageInfo(data);

          if (id && records.length) {
            const chat = records.find((r) => r.uuid === id);
            selectChat(chat);
          }
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isObject(currentChat) && has(currentChat, "id")) {
      findMessages(currentChat.id).then(() => {
        if (typeof scrollToBottomRef.current === "function") {
          setTimeout(() => {
            scrollToBottomRef.current();
          }, 300);
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentChat]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketConnection({ companyId });

    socket.on(`company-${companyId}-chat-user-${user.id}`, (data) => {
      if (data.action === "create") {
        setChats((prev) => [data.record, ...prev]);
      }
      if (data.action === "update") {
        const changedChats = chats.map((chat) => {
          if (chat.id === data.record.id) {
            setCurrentChat(data.record);
            return {
              ...data.record,
            };
          }
          return chat;
        });
        setChats(changedChats);
      }
    });

    socket.on(`company-${companyId}-chat`, (data) => {
      if (data.action === "delete") {
        const filteredChats = chats.filter((c) => c.id !== +data.id);
        setChats(filteredChats);
        setMessages([]);
        setMessagesPage(1);
        setMessagesPageInfo({ hasMore: false });
        setCurrentChat({});
        history.push("/chats");
      }
    });

    if (isObject(currentChat) && has(currentChat, "id")) {
      socket.on(`company-${companyId}-chat-${currentChat.id}`, (data) => {
        if (data.action === "new-message") {
          setMessages((prev) => [...prev, data.newMessage]);
          const changedChats = chats.map((chat) => {
            if (chat.id === data.newMessage.chatId) {
              return {
                ...data.chat,
              };
            }
            return chat;
          });
          setChats(changedChats);
          scrollToBottomRef.current();
        }

        if (data.action === "update") {
          const changedChats = chats.map((chat) => {
            if (chat.id === data.chat.id) {
              return {
                ...data.chat,
              };
            }
            return chat;
          });
          setChats(changedChats);
          scrollToBottomRef.current();
        }
      });
    }

    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentChat]);

  const selectChat = (chat) => {
    try {
      setMessages([]);
      setMessagesPage(1);
      setCurrentChat(chat);
      setTab(1);
    } catch (err) {
      console.error("Erro ao selecionar chat:", err);
    }
  };

  const sendMessage = async (contentMessage) => {
    setLoading(true);
    try {
      await api.post(`/chats/${currentChat.id}/messages`, {
        message: contentMessage,
      });
    } catch (err) {
      console.error("Erro ao enviar mensagem:", err);
    }
    setLoading(false);
  };

  const deleteChat = async (chat) => {
    try {
      await api.delete(`/chats/${chat.id}`);
    } catch (err) {
      console.error("Erro ao deletar chat:", err);
    }
  };

  const findMessages = async (chatId) => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/chats/${chatId}/messages?pageNumber=${messagesPage}`
      );
      setMessagesPage((prev) => prev + 1);
      setMessagesPageInfo(data);
      setMessages((prev) => [...data.records, ...prev]);
    } catch (err) {
      console.error("Erro ao buscar mensagens:", err);
    }
    setLoading(false);
  };

  const loadMoreMessages = async () => {
    if (!loading && messagesPageInfo.hasMore) {
      findMessages(currentChat.id);
    }
  };

  const findChats = async () => {
    try {
      const { data } = await api.get("/chats");
      return data;
    } catch (err) {
      console.error("Erro ao buscar chats:", err);
    }
  };

  const renderGrid = () => {
    return (
      <Grid className={classes.gridContainer} container>
        <Grid className={classes.gridItem} md={3} item>
          <div className={classes.btnContainer}>
            <Button
              onClick={() => {
                setDialogType("new");
                setShowDialog(true);
              }}
              className={classes.buttonPrimary}
              variant="contained"
            >
              Nova Conversa
            </Button>
          </div>
          <ChatList
            chats={chats}
            pageInfo={chatsPageInfo}
            loading={loading}
            handleSelectChat={(chat) => selectChat(chat)}
            handleDeleteChat={(chat) => deleteChat(chat)}
            handleEditChat={(chat) => {
              setDialogType("edit");
              setCurrentChat(chat); // Passa o chat para edição
              setShowDialog(true);
            }}
            currentChat={currentChat} // Passa o chat selecionado para destacar na lista
          />
        </Grid>
        <Grid className={classes.gridItem} md={9} item>
          {isObject(currentChat) && has(currentChat, "id") ? (
            <ChatMessages
              chat={currentChat}
              scrollToBottomRef={scrollToBottomRef}
              pageInfo={messagesPageInfo}
              messages={messages}
              loading={loading}
              handleSendMessage={sendMessage}
              handleLoadMore={loadMoreMessages}
            />
          ) : (
            <Paper square variant="outlined" className={classes.welcomeMsg}>
              <Typography variant="h6" style={{ color: whatsappColors.textSecondary }}>
                Selecione uma conversa para começar a interagir.
              </Typography>
            </Paper>
          )}
        </Grid>
      </Grid>
    );
  };

  const renderTab = () => {
    return (
      <Grid className={classes.gridContainer} container>
        <Grid item xs={12}>
          <Tabs
            value={tab}
            indicatorColor="primary"
            textColor="primary"
            onChange={(e, v) => setTab(v)}
            aria-label="abas de conversas e mensagens"
            className={classes.tabs}
          >
            <Tab label="Conversas" className={classes.tab} />
            <Tab label="Mensagens" className={classes.tab} disabled={!isObject(currentChat) || !has(currentChat, "id")} />
          </Tabs>
        </Grid>
        {tab === 0 && (
          <Grid className={classes.gridItemTab} item xs={12}>
            <div className={classes.btnContainer}>
              <Button
                onClick={() => {
                  setDialogType("new");
                  setShowDialog(true);
                }}
                className={classes.buttonPrimary}
                variant="contained"
              >
                Nova Conversa
              </Button>
            </div>
            <ChatList
              chats={chats}
              pageInfo={chatsPageInfo}
              loading={loading}
              handleSelectChat={(chat) => selectChat(chat)}
              handleDeleteChat={(chat) => deleteChat(chat)}
              handleEditChat={(chat) => {
                setDialogType("edit");
                setCurrentChat(chat);
                setShowDialog(true);
              }}
              currentChat={currentChat}
            />
          </Grid>
        )}
        {tab === 1 && (
          <Grid className={classes.gridItemTab} item xs={12}>
            {isObject(currentChat) && has(currentChat, "id") ? (
              <ChatMessages
                chat={currentChat}
                scrollToBottomRef={scrollToBottomRef}
                pageInfo={messagesPageInfo}
                messages={messages}
                loading={loading}
                handleSendMessage={sendMessage}
                handleLoadMore={loadMoreMessages}
              />
            ) : (
              <Paper square variant="outlined" className={classes.welcomeMsg}>
                <Typography variant="h6" style={{ color: whatsappColors.textSecondary }}>
                  Selecione uma conversa na aba "Conversas" para ver as mensagens.
                </Typography>
              </Paper>
            )}
          </Grid>
        )}
      </Grid>
    );
  };

  return (
    <>
      <ChatModal
        type={dialogType}
        open={showDialog}
        chat={currentChat}
        handleLoadNewChat={(data) => {
          setMessages([]);
          setMessagesPage(1);
          setCurrentChat(data);
          setTab(1);
          history.push(`/chats/${data.uuid}`);
        }}
        handleClose={() => setShowDialog(false)}
      />
      <Paper className={classes.mainContainer}>
        {isWidthUp("md", props.width) ? renderGrid() : renderTab()}
      </Paper>
    </>
  );
}

export default withWidth()(Chat);
