import React, { useContext, useEffect, useRef, useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import SearchIcon from "@material-ui/icons/Search";
import InputBase from "@material-ui/core/InputBase";
import Tabs from "@material-ui/core/Tabs";
import Tab from "@material-ui/core/Tab";
import MoveToInboxIcon from "@material-ui/icons/MoveToInbox";
import CheckBoxIcon from "@material-ui/icons/CheckBox";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import Switch from "@material-ui/core/Switch";
import { Button, Fab, ThemeProvider, createTheme } from "@material-ui/core";
import AddIcon from "@material-ui/icons/Add";

import NewTicketModal from "../NewTicketModal";
import TicketsList from "../TicketsList";
import TabPanel from "../TabPanel";

import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { Can } from "../Can";
import TicketsQueueSelect from "../TicketsQueueSelect";

// Tema customizado com cores do WhatsApp
const whatsappTheme = createTheme({
	palette: {
		primary: {
			main: "#075E54", // Verde principal do WhatsApp
			light: "#25D366", // Verde claro
		},
		secondary: {
			main: "#DCF8C6", // Verde para mensagens do usuário
		},
		background: {
			default: "#ECE5DD", // Fundo padrão do WhatsApp
			paper: "#FFFFFF",
		},
		text: {
			primary: "#000000",
			secondary: "#666666",
		},
	},
	typography: {
		fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
		button: {
			textTransform: "none",
			fontWeight: 500,
		},
	},
});

const useStyles = makeStyles((theme) => ({
	ticketsWrapper: {
		position: "relative",
		display: "flex",
		height: "100%",
		flexDirection: "column",
		overflow: "hidden",
		borderTopRightRadius: 0,
		borderBottomRightRadius: 0,
		backgroundColor: theme.palette.background.default,
	},

	tabsHeader: {
		flex: "none",
		backgroundColor: "#FFFFFF",
		borderBottom: `1px solid ${theme.palette.divider}`,
		boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
	},

	settingsIcon: {
		alignSelf: "center",
		marginLeft: "auto",
		padding: 8,
	},

	tab: {
		minWidth: 120,
		width: 120,
		textTransform: "none",
		fontWeight: 500,
		fontSize: "0.95rem",
		color: theme.palette.text.secondary,
		"&.Mui-selected": {
			color: theme.palette.primary.main,
			fontWeight: 600,
		},
	},

	ticketOptionsBox: {
		display: "flex",
		justifyContent: "space-between",
		alignItems: "center",
		backgroundColor: "#FFFFFF",
		padding: theme.spacing(1.5),
		borderBottom: `1px solid ${theme.palette.divider}`,
		gap: theme.spacing(1),
	},

	searchInputWrapper: {
		flex: 1,
		backgroundColor: theme.palette.background.default,
		display: "flex",
		borderRadius: 24,
		padding: "8px 12px",
		marginRight: theme.spacing(1),
		alignItems: "center",
		boxShadow: "0 1px 2px rgba(0, 0, 0, 0.08)",
	},

	searchIcon: {
		color: theme.palette.text.secondary,
		marginLeft: 4,
		marginRight: 8,
		alignSelf: "center",
		fontSize: "1.3rem",
	},

	searchInput: {
		flex: 1,
		border: "none",
		borderRadius: 24,
		backgroundColor: "transparent",
		fontSize: "0.95rem",
		"&::placeholder": {
			color: theme.palette.text.secondary,
			opacity: 0.7,
		},
	},

	newButton: {
		backgroundColor: theme.palette.primary.main,
		color: "#FFFFFF",
		textTransform: "none",
		fontWeight: 500,
		borderRadius: 20,
		padding: "8px 16px",
		"&:hover": {
			backgroundColor: theme.palette.primary.dark || "#064E4B",
		},
	},

	fabButton: {
		backgroundColor: theme.palette.primary.main,
		color: "#FFFFFF",
		"&:hover": {
			backgroundColor: theme.palette.primary.dark || "#064E4B",
		},
	},

	queueSelect: {
		minWidth: 150,
	},
}));

const TicketsManager = () => {
	const classes = useStyles();
	const [searchParam, setSearchParam] = useState("");
	const [tab, setTab] = useState("open");
	const [newTicketModalOpen, setNewTicketModalOpen] = useState(false);
	const [showAllTickets, setShowAllTickets] = useState(false);
	const searchInputRef = useRef();
	const { user } = useContext(AuthContext);

	const userQueueIds = user.queues.map((q) => q.id);
	const [selectedQueueIds, setSelectedQueueIds] = useState(userQueueIds || []);

	// Efeito para focar no campo de busca quando a aba "search" é selecionada
	useEffect(() => {
		if (tab === "search" && searchInputRef.current) {
			searchInputRef.current.focus();
		}
	}, [tab]);

	// Debounce para a busca
	let searchTimeout;

	const handleSearch = (e) => {
		const searchedTerm = e.target.value.toLowerCase();

		clearTimeout(searchTimeout);

		if (searchedTerm === "") {
			setSearchParam(searchedTerm);
			return;
		}

		searchTimeout = setTimeout(() => {
			setSearchParam(searchedTerm);
		}, 500);
	};

	const handleChangeTab = (e, newValue) => {
		setTab(newValue);
	};

	const handleOpenNewTicketModal = () => {
		setNewTicketModalOpen(true);
	};

	const handleCloseNewTicketModal = () => {
		setNewTicketModalOpen(false);
	};

	return (
		<ThemeProvider theme={whatsappTheme}>
			<Paper elevation={0} variant="outlined" className={classes.ticketsWrapper}>
				<NewTicketModal
					modalOpen={newTicketModalOpen}
					onClose={handleCloseNewTicketModal}
				/>

				{/* Cabeçalho com Abas */}
				<Paper elevation={0} square className={classes.tabsHeader}>
					<Tabs
						value={tab}
						onChange={handleChangeTab}
						variant="fullWidth"
						indicatorColor="primary"
						textColor="primary"
						aria-label="Abas de tickets"
					>
						<Tab
							value="open"
							icon={<MoveToInboxIcon />}
							label={i18n.t("tickets.tabs.open.title")}
							classes={{ root: classes.tab }}
						/>
						<Tab
							value="closed"
							icon={<CheckBoxIcon />}
							label={i18n.t("tickets.tabs.closed.title")}
							classes={{ root: classes.tab }}
						/>
						<Tab
							value="search"
							icon={<SearchIcon />}
							label={i18n.t("tickets.tabs.search.title")}
							classes={{ root: classes.tab }}
						/>
					</Tabs>
				</Paper>

				{/* Barra de Opções */}
				<Paper square elevation={0} className={classes.ticketOptionsBox}>
					{tab === "search" ? (
						<div className={classes.searchInputWrapper}>
							<SearchIcon className={classes.searchIcon} />
							<InputBase
								className={classes.searchInput}
								inputRef={searchInputRef}
								placeholder={i18n.t("tickets.search.placeholder")}
								type="search"
								onChange={handleSearch}
								fullWidth
							/>
						</div>
					) : (
						<>
							<Button
								className={classes.newButton}
								onClick={handleOpenNewTicketModal}
								startIcon={<AddIcon />}
								size="small"
							>
								{i18n.t("tickets.buttons.new") || "+ Novo"}
							</Button>

							<Can
								role={user.profile}
								perform="tickets-manager:showall"
								yes={() => (
									<FormControlLabel
										label={i18n.t("tickets.buttons.showAll")}
										labelPlacement="start"
										control={
											<Switch
												size="small"
												checked={showAllTickets}
												onChange={() =>
													setShowAllTickets((prevState) => !prevState)
												}
												name="showAllTickets"
												color="primary"
											/>
										}
									/>
								)}
							/>
						</>
					)}

					<TicketsQueueSelect
						className={classes.queueSelect}
						selectedQueueIds={selectedQueueIds}
						userQueues={user?.queues}
						onChange={(values) => setSelectedQueueIds(values)}
					/>
				</Paper>

				{/* Painéis de Conteúdo */}
				<TabPanel value={tab} name="open" className={classes.ticketsWrapper}>
					<TicketsList
						status="open"
						showAll={showAllTickets}
						selectedQueueIds={selectedQueueIds}
					/>
					<TicketsList status="pending" selectedQueueIds={selectedQueueIds} />
				</TabPanel>

				<TabPanel value={tab} name="closed" className={classes.ticketsWrapper}>
					<TicketsList
						status="closed"
						showAll={true}
						selectedQueueIds={selectedQueueIds}
					/>
				</TabPanel>

				<TabPanel value={tab} name="search" className={classes.ticketsWrapper}>
					<TicketsList
						searchParam={searchParam}
						showAll={true}
						selectedQueueIds={selectedQueueIds}
					/>
				</TabPanel>
			</Paper>
		</ThemeProvider>
	);
};

export default TicketsManager;
