import React from "react";
import { useParams } from "react-router-dom";
import Grid from "@material-ui/core/Grid";
import Paper from "@material-ui/core/Paper";
import Typography from "@material-ui/core/Typography";
import { makeStyles, useTheme } from "@material-ui/core/styles";

import TicketsManager from "../../components/TicketsManager/";
import Ticket from "../../components/Ticket/";

import logo from "../../assets/logo.png";
import logoWhite from "../../assets/logo-white.png";

import { i18n } from "../../translate/i18n";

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
};

const useStyles = makeStyles((theme) => ({
  chatContainer: {
    flex: 1,
    backgroundColor: whatsappColors.background,
    padding: theme.spacing(2),
    height: `calc(100vh - 64px)`,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },

  chatPapper: {
    display: "flex",
    height: "100%",
    borderRadius: theme.spacing(1),
    overflow: "hidden",
    boxShadow: "0px 2px 10px rgba(0, 0, 0, 0.05)",
  },

  contactsWrapper: {
    display: "flex",
    height: "100%",
    flexDirection: "column",
    overflowY: "auto",
    borderRight: `1px solid ${whatsappColors.border}`,
    backgroundColor: whatsappColors.white,
    [theme.breakpoints.down("sm")]: {
      xs: 12,
      height: "50%",
      borderRight: "none",
      borderBottom: `1px solid ${whatsappColors.border}`,
    },
  },

  messagessWrapper: {
    display: "flex",
    height: "100%",
    flexDirection: "column",
    backgroundColor: whatsappColors.background,
    [theme.breakpoints.down("sm")]: {
      xs: 12,
      height: "50%",
    },
  },

  // NOVA ÁREA: logo responsivo e centralizado
  welcomeMsg: {
    backgroundColor: whatsappColors.background,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
    textAlign: "center",
    flexDirection: "column",
    color: whatsappColors.textSecondary,
    padding: theme.spacing(4),
  },

  logoContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: "60%",
    maxHeight: "400px",
  },

  logoImage: {
    maxWidth: "60%",
    maxHeight: "100%",
    height: "auto",
    width: "auto",
    objectFit: "contain",
    transition: "transform 0.3s ease",
    "&:hover": {
      transform: "scale(1.05)",
    },
  },

  welcomeText: {
    fontSize: "1.2rem",
    color: whatsappColors.textSecondary,
    marginTop: theme.spacing(3),
  },
}));

const ChatModernizado = () => {
  const classes = useStyles();
  const theme = useTheme();
  const { ticketId } = useParams();

  return (
    <div className={classes.chatContainer}>
      <Paper elevation={0} className={classes.chatPapper}>
        <Grid container spacing={0} style={{ height: "100%" }}>
          <Grid item xs={12} sm={4} className={classes.contactsWrapper}>
            <TicketsManager />
          </Grid>

          <Grid item xs={12} sm={8} className={classes.messagessWrapper}>
            {ticketId ? (
              <Ticket />
            ) : (
              <div className={classes.welcomeMsg}>
                <div className={classes.logoContainer}>
                  <img
                    src={theme.palette.type === "light" ? logo : logoWhite}
                    alt="Logo da Aplicação"
                    className={classes.logoImage}
                  />
                </div>
                <Typography variant="h6" className={classes.welcomeText}>
                  {i18n.t("chat.noTicketMessage") ||
                    "Selecione um chat para começar a conversar"}
                </Typography>
              </div>
            )}
          </Grid>
        </Grid>
      </Paper>
    </div>
  );
};

export default ChatModernizado;
