import React, { useState, useContext } from "react";
import {
  Button,
  CssBaseline,
  TextField,
  Typography,
  Container,
  Box,
  makeStyles,
} from "@material-ui/core";
import { AuthContext } from "../../context/Auth/AuthContext";
import logo from "../../assets/logo.png"; // substitua por seu logo TZAP
import { i18n } from "../../translate/i18n";

const useStyles = makeStyles((theme) => ({
  root: {
    width: "100vw",
    height: "100vh",
    backgroundColor: "#ffffff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  paper: {
    backgroundColor: "#fff",
    padding: "50px 40px",
    borderRadius: "16px",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
    textAlign: "center",
    width: "100%",
    maxWidth: "400px",
  },
  logo: {
    width: "60%",
    marginBottom: theme.spacing(4),
  },
  textField: {
    marginTop: theme.spacing(2),
  },
  button: {
    marginTop: theme.spacing(4),
    backgroundColor: "#25D366",
    color: "#fff",
    fontWeight: "bold",
    padding: "12px",
    borderRadius: "10px",
    textTransform: "none",
    fontSize: "16px",
    transition: "0.3s",
    "&:hover": {
      backgroundColor: "#1ebe5d",
      transform: "scale(1.02)",
    },
  },
  footer: {
    marginTop: theme.spacing(3),
    color: "#888",
    fontSize: "0.8rem",
  },
}));

const Login = () => {
  const classes = useStyles();
  const { handleLogin } = useContext(AuthContext);

  const [user, setUser] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleLogin(user);
  };

  return (
    <div className={classes.root}>
      <Container component="main" maxWidth="xs">
        <CssBaseline />
        <Box className={classes.paper}>
          <img src={logo} alt="TZAP" className={classes.logo} />
          <Typography variant="h6" gutterBottom>
            Bem-vindo ao sistema TZAP
          </Typography>
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              variant="outlined"
              label={i18n.t("login.form.email")}
              name="email"
              type="email"
              value={user.email}
              onChange={handleChange}
              className={classes.textField}
            />
            <TextField
              fullWidth
              variant="outlined"
              label={i18n.t("login.form.password")}
              name="password"
              type="password"
              value={user.password}
              onChange={handleChange}
              className={classes.textField}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              className={classes.button}
            >
              {i18n.t("login.buttons.submit")}
            </Button>
          </form>
          <Typography className={classes.footer}>
            © {new Date().getFullYear()} TZAP by Thiago Romanini
          </Typography>
        </Box>
      </Container>
    </div>
  );
};

export default Login;
