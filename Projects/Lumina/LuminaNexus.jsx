import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  Book, Search, ChevronRight, ChevronLeft, ChevronDown, ChevronUp,
  Bookmark, X, Sparkles, BookOpen, ArrowLeft, Send, Save, History,
  Settings, Plus, Lock, Crown, Library, Download, Home, Check,
  CheckCircle, ExternalLink, Sun, Moon, Award, Star, Eye, Menu,
  HelpCircle, GitBranch, Users, MapPin, ScrollText, Maximize2,
  Minimize2, ZoomIn, ZoomOut, Info, ArrowRight, Loader2, XCircle
} from "lucide-react";

/* ═══════════════════════════════════════════════════════
   SECTION 1 — DATA & CONSTANTS
   ═══════════════════════════════════════════════════════ */

const ERAS = [
  { id: 'creation', name: 'Creation & Antediluvians', range: '~4000–2348 BC', color: '#1a1a2e' },
  { id: 'patriarchs', name: 'The Patriarchs', range: '~2166–1526 BC', color: '#16213e' },
  { id: 'exodus', name: 'Exodus & Conquest', range: '~1526–1375 BC', color: '#0f3460' },
  { id: 'judges', name: 'The Judges', range: '~1375–1050 BC', color: '#533483' },
  { id: 'united_kingdom', name: 'United Kingdom', range: '~1050–930 BC', color: '#e94560' },
  { id: 'divided_kingdom', name: 'Divided Kingdom', range: '~930–586 BC', color: '#b55400' },
  { id: 'exile', name: 'The Exile', range: '~586–538 BC', color: '#4a4a4a' },
  { id: 'return', name: 'Return & Restoration', range: '~538–400 BC', color: '#1a5c3a' },
  { id: 'intertestamental', name: 'Intertestamental', range: '~400 BC–6 BC', color: '#3d3d6b' },
  { id: 'gospel', name: 'The Gospel Era', range: '~6 BC–33 AD', color: '#8b0000' },
  { id: 'apostolic', name: 'Apostolic Age', range: '~33–100 AD', color: '#1a3c5e' },
];

const LINEAGE = [
  { id:'adam', name:'Adam', era:'creation', messianic:true, age:930, parent:null, spouse:['eve'], children:['seth','cain','abel'], refs:['Genesis 1:26-27','Genesis 5:1-5'], summary:'The first human created by God from the dust of the ground.', significance:'First man, created in the image of God.' },
  { id:'eve', name:'Eve', era:'creation', parent:null, spouse:['adam'], children:['seth','cain','abel'], refs:['Genesis 2:21-23','Genesis 3:20'], summary:'The first woman, mother of all living.' },
  { id:'cain', name:'Cain', era:'creation', parent:'adam', children:[], refs:['Genesis 4:1-16'], summary:'Firstborn of Adam. Murdered his brother Abel.' },
  { id:'abel', name:'Abel', era:'creation', parent:'adam', children:[], refs:['Genesis 4:2-8','Hebrews 11:4'], summary:'Second son of Adam. First martyr.' },
  { id:'seth', name:'Seth', era:'creation', messianic:true, age:912, parent:'adam', children:['enosh'], refs:['Genesis 4:25-26','Genesis 5:3-8'], summary:'Third son of Adam, born after Abel\'s death.' },
  { id:'enosh', name:'Enosh', era:'creation', messianic:true, age:905, parent:'seth', children:['kenan'], refs:['Genesis 5:6-11'] },
  { id:'kenan', name:'Kenan', era:'creation', messianic:true, age:910, parent:'enosh', children:['mahalalel'], refs:['Genesis 5:9-14'] },
  { id:'mahalalel', name:'Mahalalel', era:'creation', messianic:true, age:895, parent:'kenan', children:['jared'], refs:['Genesis 5:12-17'] },
  { id:'jared', name:'Jared', era:'creation', messianic:true, age:962, parent:'mahalalel', children:['enoch'], refs:['Genesis 5:15-20'] },
  { id:'enoch', name:'Enoch', era:'creation', messianic:true, age:365, parent:'jared', children:['methuselah'], refs:['Genesis 5:18-24','Hebrews 11:5'], summary:'Walked with God and was taken up without dying.', significance:'One of only two people who never died.' },
  { id:'methuselah', name:'Methuselah', era:'creation', messianic:true, age:969, parent:'enoch', children:['lamech_s'], refs:['Genesis 5:21-27'], summary:'Longest-lived person in the Bible at 969 years.' },
  { id:'lamech_s', name:'Lamech', era:'creation', messianic:true, age:777, parent:'methuselah', children:['noah'], refs:['Genesis 5:25-31'] },
  { id:'noah', name:'Noah', era:'creation', messianic:true, age:950, parent:'lamech_s', children:['shem','ham','japheth'], refs:['Genesis 5:28-9:29','Hebrews 11:7'], summary:'Built the Ark and survived the Great Flood.', significance:'Through him humanity was preserved. God\'s covenant of the rainbow.' },
  { id:'shem', name:'Shem', era:'creation', messianic:true, age:600, parent:'noah', children:['arphaxad'], refs:['Genesis 10:21-31','Genesis 11:10-11'], summary:'Eldest son of Noah. Father of Semitic peoples.' },
  { id:'ham', name:'Ham', era:'creation', parent:'noah', children:[], refs:['Genesis 9:22','Genesis 10:6-20'] },
  { id:'japheth', name:'Japheth', era:'creation', parent:'noah', children:[], refs:['Genesis 10:2-5'] },
  { id:'arphaxad', name:'Arphaxad', era:'creation', messianic:true, parent:'shem', children:['shelah'], refs:['Genesis 11:12-13'] },
  { id:'shelah', name:'Shelah', era:'creation', messianic:true, parent:'arphaxad', children:['eber'], refs:['Genesis 11:14-15'] },
  { id:'eber', name:'Eber', era:'creation', messianic:true, parent:'shelah', children:['peleg'], refs:['Genesis 11:16-17'], summary:'Ancestor of the Hebrews—the name derives from Eber.' },
  { id:'peleg', name:'Peleg', era:'creation', messianic:true, parent:'eber', children:['reu'], refs:['Genesis 10:25','Genesis 11:18-19'], summary:'In his days "the earth was divided."' },
  { id:'reu', name:'Reu', era:'creation', messianic:true, parent:'peleg', children:['serug'], refs:['Genesis 11:20-21'] },
  { id:'serug', name:'Serug', era:'creation', messianic:true, parent:'reu', children:['nahor'], refs:['Genesis 11:22-23'] },
  { id:'nahor', name:'Nahor', era:'creation', messianic:true, parent:'serug', children:['terah'], refs:['Genesis 11:24-25'] },
  { id:'terah', name:'Terah', era:'patriarchs', messianic:true, age:205, parent:'nahor', children:['abraham'], refs:['Genesis 11:24-32'], summary:'Father of Abraham. Led his family from Ur toward Canaan.' },
  { id:'abraham', name:'Abraham', era:'patriarchs', messianic:true, age:175, parent:'terah', spouse:['sarah','hagar'], children:['isaac','ishmael'], refs:['Genesis 12-25','Romans 4','Hebrews 11:8-19'], summary:'Father of many nations. Called by God to journey to Canaan.', significance:'Father of Judaism, Christianity, and Islam.' },
  { id:'sarah', name:'Sarah', era:'patriarchs', age:127, parent:null, spouse:['abraham'], children:['isaac'], refs:['Genesis 11:29-23:19'], summary:'Wife of Abraham. Bore Isaac in old age.' },
  { id:'hagar', name:'Hagar', era:'patriarchs', parent:null, spouse:['abraham'], children:['ishmael'], refs:['Genesis 16','Genesis 21:9-21'] },
  { id:'ishmael', name:'Ishmael', era:'patriarchs', age:137, parent:'abraham', children:[], refs:['Genesis 16','Genesis 25:12-18'], summary:'First son of Abraham through Hagar. Ancestor of the Arab peoples.' },
  { id:'isaac', name:'Isaac', era:'patriarchs', messianic:true, age:180, parent:'abraham', spouse:['rebekah'], children:['jacob','esau'], refs:['Genesis 21-27','Hebrews 11:20'], summary:'Child of promise. Nearly sacrificed on Mount Moriah.' },
  { id:'rebekah', name:'Rebekah', era:'patriarchs', parent:null, spouse:['isaac'], children:['jacob','esau'], refs:['Genesis 24-27'] },
  { id:'esau', name:'Esau', era:'patriarchs', parent:'isaac', children:[], refs:['Genesis 25-36'], summary:'Sold his birthright. Father of the Edomites.' },
  { id:'jacob', name:'Jacob (Israel)', era:'patriarchs', messianic:true, age:147, parent:'isaac', spouse:['leah','rachel'], children:['reuben','simeon','levi','judah','joseph','benjamin'], refs:['Genesis 25-50'], summary:'Renamed Israel after wrestling with God. Father of the twelve tribes.', significance:'The nation of Israel takes its name from him.' },
  { id:'leah', name:'Leah', era:'patriarchs', parent:null, spouse:['jacob'], children:['reuben','simeon','levi','judah'], refs:['Genesis 29-35'] },
  { id:'rachel', name:'Rachel', era:'patriarchs', parent:null, spouse:['jacob'], children:['joseph','benjamin'], refs:['Genesis 29-35'], summary:'Beloved wife of Jacob. Died in childbirth with Benjamin.' },
  { id:'judah', name:'Judah', era:'patriarchs', messianic:true, parent:'jacob', children:['perez'], refs:['Genesis 38','Genesis 49:8-12','Matthew 1:2-3'], summary:'Fourth son of Jacob.', significance:'The royal/Messianic line. "The scepter shall not depart from Judah."' },
  { id:'joseph', name:'Joseph', era:'patriarchs', parent:'jacob', children:[], refs:['Genesis 37-50'], summary:'Sold into slavery, rose to become vizier of Egypt.', significance:'A type of Christ—betrayed, exalted, and savior of his family.' },
  { id:'benjamin', name:'Benjamin', era:'patriarchs', parent:'jacob', children:[], refs:['Genesis 35:16-18'] },
  { id:'levi', name:'Levi', era:'patriarchs', parent:'jacob', children:['kohath'], refs:['Genesis 29:34','Exodus 6:16-25'], summary:'His descendants became the priestly tribe.' },
  { id:'reuben', name:'Reuben', era:'patriarchs', parent:'jacob', children:[], refs:['Genesis 29:32','Genesis 49:3-4'] },
  { id:'simeon', name:'Simeon', era:'patriarchs', parent:'jacob', children:[], refs:['Genesis 29:33'] },
  { id:'perez', name:'Perez', era:'patriarchs', messianic:true, parent:'judah', children:['hezron'], refs:['Genesis 38:27-30','Ruth 4:18-22','Matthew 1:3'] },
  { id:'hezron', name:'Hezron', era:'patriarchs', messianic:true, parent:'perez', children:['ram'], refs:['Ruth 4:18-19','Matthew 1:3'] },
  { id:'ram', name:'Ram', era:'patriarchs', messianic:true, parent:'hezron', children:['amminadab'], refs:['Ruth 4:19','Matthew 1:3-4'] },
  { id:'amminadab', name:'Amminadab', era:'exodus', messianic:true, parent:'ram', children:['nahshon'], refs:['Ruth 4:19-20','Matthew 1:4'] },
  { id:'nahshon', name:'Nahshon', era:'exodus', messianic:true, parent:'amminadab', children:['salmon'], refs:['Ruth 4:20','Matthew 1:4','Numbers 1:7'], summary:'Leader of the tribe of Judah during the Exodus.' },
  { id:'kohath', name:'Kohath', era:'exodus', parent:'levi', children:['amram'], refs:['Exodus 6:16-18'] },
  { id:'amram', name:'Amram', era:'exodus', parent:'kohath', children:['moses','aaron'], refs:['Exodus 6:18-20'] },
  { id:'moses', name:'Moses', era:'exodus', age:120, parent:'amram', children:[], refs:['Exodus 2-Deuteronomy 34','Hebrews 11:24-28'], summary:'The great lawgiver. Led Israel out of Egypt.', significance:'Prophet, lawgiver, mediator of the Old Covenant.' },
  { id:'aaron', name:'Aaron', era:'exodus', age:123, parent:'amram', children:[], refs:['Exodus 4-Numbers 20'], summary:'Brother of Moses. First High Priest of Israel.' },
  { id:'salmon', name:'Salmon', era:'judges', messianic:true, parent:'nahshon', spouse:['rahab'], children:['boaz'], refs:['Ruth 4:20-21','Matthew 1:4-5'] },
  { id:'rahab', name:'Rahab', era:'judges', parent:null, spouse:['salmon'], children:['boaz'], refs:['Joshua 2','Hebrews 11:31','Matthew 1:5'], summary:'Former prostitute of Jericho. Sheltered the spies.', significance:'A Gentile woman in the Messianic line.' },
  { id:'boaz', name:'Boaz', era:'judges', messianic:true, parent:'salmon', spouse:['ruth'], children:['obed'], refs:['Ruth 2-4','Matthew 1:5'], summary:'Kinsman-redeemer who married Ruth.', significance:'A type of Christ as redeemer.' },
  { id:'ruth', name:'Ruth', era:'judges', parent:null, spouse:['boaz'], children:['obed'], refs:['Ruth 1-4','Matthew 1:5'], summary:'Moabite woman who pledged loyalty to Naomi and God.', significance:'Gentile woman in the Messianic line. Embodies faithfulness.' },
  { id:'obed', name:'Obed', era:'judges', messianic:true, parent:'boaz', children:['jesse'], refs:['Ruth 4:17-22','Matthew 1:5'] },
  { id:'jesse', name:'Jesse', era:'united_kingdom', messianic:true, parent:'obed', children:['david'], refs:['Ruth 4:22','1 Samuel 16-17','Isaiah 11:1','Matthew 1:5-6'], summary:'Father of David. Isaiah prophesied "a shoot from the stump of Jesse."' },
  { id:'david', name:'David', era:'united_kingdom', messianic:true, age:70, parent:'jesse', spouse:['bathsheba'], children:['solomon','absalom'], refs:['1 Samuel 16-1 Kings 2','Matthew 1:6','Acts 13:22'], summary:'Shepherd, warrior, poet, and king of Israel.', significance:'Greatest king. Jesus is called "Son of David." Author of many Psalms.' },
  { id:'bathsheba', name:'Bathsheba', era:'united_kingdom', parent:null, spouse:['david'], children:['solomon'], refs:['2 Samuel 11-12','Matthew 1:6'] },
  { id:'absalom', name:'Absalom', era:'united_kingdom', parent:'david', children:[], refs:['2 Samuel 13-18'], summary:'Rebelled against David, killed in battle.' },
  { id:'solomon', name:'Solomon', era:'united_kingdom', messianic:true, parent:'david', children:['rehoboam'], refs:['1 Kings 1-11','Matthew 1:6-7'], summary:'Wisest king. Built the First Temple.', significance:'Author of Proverbs, Ecclesiastes, Song of Solomon.' },
  { id:'rehoboam', name:'Rehoboam', era:'divided_kingdom', messianic:true, parent:'solomon', children:['abijah'], refs:['1 Kings 12-14','Matthew 1:7'], summary:'His harshness split the kingdom.' },
  { id:'abijah', name:'Abijah', era:'divided_kingdom', messianic:true, parent:'rehoboam', children:['asa'], refs:['1 Kings 15:1-8','Matthew 1:7'] },
  { id:'asa', name:'Asa', era:'divided_kingdom', messianic:true, parent:'abijah', children:['jehoshaphat'], refs:['1 Kings 15:9-24','Matthew 1:7-8'] },
  { id:'jehoshaphat', name:'Jehoshaphat', era:'divided_kingdom', messianic:true, parent:'asa', children:['jehoram'], refs:['1 Kings 22','Matthew 1:8'] },
  { id:'jehoram', name:'Jehoram', era:'divided_kingdom', messianic:true, parent:'jehoshaphat', children:['uzziah'], refs:['2 Kings 8:16-24','Matthew 1:8'] },
  { id:'uzziah', name:'Uzziah', era:'divided_kingdom', messianic:true, parent:'jehoram', children:['jotham'], refs:['2 Kings 15:1-7','Matthew 1:8-9'] },
  { id:'jotham', name:'Jotham', era:'divided_kingdom', messianic:true, parent:'uzziah', children:['ahaz'], refs:['2 Kings 15:32-38','Matthew 1:9'] },
  { id:'ahaz', name:'Ahaz', era:'divided_kingdom', messianic:true, parent:'jotham', children:['hezekiah'], refs:['2 Kings 16','Matthew 1:9','Isaiah 7:1-16'] },
  { id:'hezekiah', name:'Hezekiah', era:'divided_kingdom', messianic:true, parent:'ahaz', children:['manasseh_k'], refs:['2 Kings 18-20','Matthew 1:9-10'], summary:'One of Judah\'s greatest kings. Restored worship.' },
  { id:'manasseh_k', name:'Manasseh', era:'divided_kingdom', messianic:true, parent:'hezekiah', children:['amon'], refs:['2 Kings 21:1-18','Matthew 1:10'] },
  { id:'amon', name:'Amon', era:'divided_kingdom', messianic:true, parent:'manasseh_k', children:['josiah'], refs:['2 Kings 21:19-26','Matthew 1:10'] },
  { id:'josiah', name:'Josiah', era:'divided_kingdom', messianic:true, parent:'amon', children:['jeconiah'], refs:['2 Kings 22-23','Matthew 1:10-11'], summary:'Found the lost Book of the Law. Greatest revival.' },
  { id:'jeconiah', name:'Jeconiah', era:'exile', messianic:true, parent:'josiah', children:['shealtiel'], refs:['2 Kings 24:6-16','Matthew 1:11-12'] },
  { id:'shealtiel', name:'Shealtiel', era:'exile', messianic:true, parent:'jeconiah', children:['zerubbabel'], refs:['Matthew 1:12','Ezra 3:2'] },
  { id:'zerubbabel', name:'Zerubbabel', era:'return', messianic:true, parent:'shealtiel', children:['abiud'], refs:['Ezra 3-5','Matthew 1:12-13'], summary:'Led the return from Babylon. Rebuilt the Temple.' },
  { id:'abiud', name:'Abiud', era:'return', messianic:true, parent:'zerubbabel', children:['eliakim_m'], refs:['Matthew 1:13'] },
  { id:'eliakim_m', name:'Eliakim', era:'intertestamental', messianic:true, parent:'abiud', children:['azor'], refs:['Matthew 1:13'] },
  { id:'azor', name:'Azor', era:'intertestamental', messianic:true, parent:'eliakim_m', children:['zadok_m'], refs:['Matthew 1:13-14'] },
  { id:'zadok_m', name:'Zadok', era:'intertestamental', messianic:true, parent:'azor', children:['achim'], refs:['Matthew 1:14'] },
  { id:'achim', name:'Achim', era:'intertestamental', messianic:true, parent:'zadok_m', children:['eliud'], refs:['Matthew 1:14'] },
  { id:'eliud', name:'Eliud', era:'intertestamental', messianic:true, parent:'achim', children:['eleazar_m'], refs:['Matthew 1:14-15'] },
  { id:'eleazar_m', name:'Eleazar', era:'intertestamental', messianic:true, parent:'eliud', children:['matthan'], refs:['Matthew 1:15'] },
  { id:'matthan', name:'Matthan', era:'intertestamental', messianic:true, parent:'eleazar_m', children:['jacob_m'], refs:['Matthew 1:15'] },
  { id:'jacob_m', name:'Jacob', era:'intertestamental', messianic:true, parent:'matthan', children:['joseph_h'], refs:['Matthew 1:15-16'] },
  { id:'joseph_h', name:'Joseph', era:'gospel', messianic:true, parent:'jacob_m', spouse:['mary'], children:['jesus'], refs:['Matthew 1:16-25','Luke 2'], summary:'Husband of Mary. Carpenter from Nazareth.' },
  { id:'mary', name:'Mary', era:'gospel', parent:null, spouse:['joseph_h'], children:['jesus'], refs:['Matthew 1-2','Luke 1-2','John 19:25-27'], summary:'Mother of Jesus. Chosen by God.' },
  { id:'jesus', name:'Jesus', era:'gospel', messianic:true, parent:'joseph_h', children:[], refs:['Matthew-John','Acts 1','Revelation 1,19,22'], summary:'Born in Bethlehem. Teacher, healer, crucified and risen.', significance:'The culmination of the Messianic line. Son of God, Savior of the world.' },
];

const LIBRARY = [
  { name:"Genesis", chapters:50, testament:"Old", available:true, hasAlts:true },
  { name:"Exodus", chapters:40, testament:"Old", available:true, hasAlts:true },
  { name:"Leviticus", chapters:27, testament:"Old", available:true, hasAlts:true },
  { name:"Numbers", chapters:36, testament:"Old", available:true, hasAlts:true },
  { name:"Deuteronomy", chapters:34, testament:"Old", available:true, hasAlts:true },
  { name:"Joshua", chapters:24, testament:"Old", available:true, hasAlts:true },
  { name:"Judges", chapters:21, testament:"Old", available:true, hasAlts:true },
  { name:"Ruth", chapters:4, testament:"Old", available:true, hasAlts:true },
  { name:"1 Samuel", chapters:31, testament:"Old", available:true, hasAlts:true },
  { name:"2 Samuel", chapters:24, testament:"Old", available:true, hasAlts:true },
  { name:"1 Kings", chapters:22, testament:"Old", available:true, hasAlts:true },
  { name:"2 Kings", chapters:25, testament:"Old", available:true, hasAlts:true },
  { name:"1 Chronicles", chapters:29, testament:"Old", available:true, hasAlts:true },
  { name:"2 Chronicles", chapters:36, testament:"Old", available:true, hasAlts:true },
  { name:"Ezra", chapters:10, testament:"Old", available:true, hasAlts:true },
  { name:"Nehemiah", chapters:13, testament:"Old", available:true, hasAlts:true },
  { name:"Esther", chapters:10, testament:"Old", available:true, hasAlts:true },
  { name:"Job", chapters:42, testament:"Old", available:true, hasAlts:true },
  { name:"Psalms", chapters:150, testament:"Old", available:true, hasAlts:true },
  { name:"Proverbs", chapters:31, testament:"Old", available:true, hasAlts:true },
  { name:"Ecclesiastes", chapters:12, testament:"Old", available:true, hasAlts:true },
  { name:"Song of Solomon", chapters:8, testament:"Old", available:true, hasAlts:true },
  { name:"Isaiah", chapters:66, testament:"Old", available:true, hasAlts:true },
  { name:"Jeremiah", chapters:52, testament:"Old", available:true, hasAlts:true },
  { name:"Lamentations", chapters:5, testament:"Old", available:true, hasAlts:true },
  { name:"Ezekiel", chapters:48, testament:"Old", available:true, hasAlts:true },
  { name:"Daniel", chapters:12, testament:"Old", available:true, hasAlts:true },
  { name:"Hosea", chapters:14, testament:"Old", available:true, hasAlts:true },
  { name:"Joel", chapters:3, testament:"Old", available:true, hasAlts:true },
  { name:"Amos", chapters:9, testament:"Old", available:true, hasAlts:true },
  { name:"Obadiah", chapters:1, testament:"Old", available:true, hasAlts:true },
  { name:"Jonah", chapters:4, testament:"Old", available:true, hasAlts:true },
  { name:"Micah", chapters:7, testament:"Old", available:true, hasAlts:true },
  { name:"Nahum", chapters:3, testament:"Old", available:true, hasAlts:true },
  { name:"Habakkuk", chapters:3, testament:"Old", available:true, hasAlts:true },
  { name:"Zephaniah", chapters:3, testament:"Old", available:true, hasAlts:true },
  { name:"Haggai", chapters:2, testament:"Old", available:true, hasAlts:true },
  { name:"Zechariah", chapters:14, testament:"Old", available:true, hasAlts:true },
  { name:"Malachi", chapters:4, testament:"Old", available:true, hasAlts:true },
  { name:"Matthew", chapters:28, testament:"New", available:true, hasAlts:true },
  { name:"Mark", chapters:16, testament:"New", available:true, hasAlts:true },
  { name:"Luke", chapters:24, testament:"New", available:true, hasAlts:true },
  { name:"John", chapters:21, testament:"New", available:true, hasAlts:true },
  { name:"Acts", chapters:28, testament:"New", available:true, hasAlts:true },
  { name:"Romans", chapters:16, testament:"New", available:true, hasAlts:true },
  { name:"1 Corinthians", chapters:16, testament:"New", available:true, hasAlts:true },
  { name:"2 Corinthians", chapters:13, testament:"New", available:true, hasAlts:true },
  { name:"Galatians", chapters:6, testament:"New", available:true, hasAlts:true },
  { name:"Ephesians", chapters:6, testament:"New", available:true, hasAlts:true },
  { name:"Philippians", chapters:4, testament:"New", available:true, hasAlts:true },
  { name:"Colossians", chapters:4, testament:"New", available:true, hasAlts:true },
  { name:"1 Thessalonians", chapters:5, testament:"New", available:true, hasAlts:true },
  { name:"2 Thessalonians", chapters:3, testament:"New", available:true, hasAlts:true },
  { name:"1 Timothy", chapters:6, testament:"New", available:true, hasAlts:true },
  { name:"2 Timothy", chapters:4, testament:"New", available:true, hasAlts:true },
  { name:"Titus", chapters:3, testament:"New", available:true, hasAlts:true },
  { name:"Philemon", chapters:1, testament:"New", available:true, hasAlts:true },
  { name:"Hebrews", chapters:13, testament:"New", available:true, hasAlts:true },
  { name:"James", chapters:5, testament:"New", available:true, hasAlts:true },
  { name:"1 Peter", chapters:5, testament:"New", available:true, hasAlts:true },
  { name:"2 Peter", chapters:3, testament:"New", available:true, hasAlts:true },
  { name:"1 John", chapters:5, testament:"New", available:true, hasAlts:true },
  { name:"2 John", chapters:1, testament:"New", available:true, hasAlts:true },
  { name:"3 John", chapters:1, testament:"New", available:true, hasAlts:true },
  { name:"Jude", chapters:1, testament:"New", available:true, hasAlts:true },
  { name:"Revelation", chapters:22, testament:"New", available:true, hasAlts:true },
  { name:"Tobit", chapters:14, testament:"Apocrypha", available:true, hasAlts:true },
  { name:"Judith", chapters:16, testament:"Apocrypha", available:true, hasAlts:true },
  { name:"Book of Enoch", chapters:108, testament:"Apocrypha", available:true, hasAlts:false },
  { name:"Epic of Gilgamesh", chapters:12, testament:"Mesopotamian", available:true, hasAlts:false },
  { name:"Bhagavad Gita", chapters:18, testament:"Indian", available:false, hasAlts:false },
  { name:"Tao Te Ching", chapters:81, testament:"EastAsian", available:false, hasAlts:false },
  { name:"Quran", chapters:114, testament:"Abrahamic", available:false, hasAlts:false },
];

const COLLECTIONS = [
  { id:'Old', title:'Old Testament', subtitle:'The Hebrew Bible', color:'#1a1a2e' },
  { id:'New', title:'New Testament', subtitle:'Christian Canon', color:'#4a1942' },
  { id:'Apocrypha', title:'Apocrypha', subtitle:'Deuterocanonical', color:'#6a1a1a' },
  { id:'Mesopotamian', title:'Mesopotamian', subtitle:'Sumerian & Babylonian', color:'#5a3600' },
  { id:'Indian', title:'Indian', subtitle:'Vedas, Gita, Sutras', color:'#6a1a2e' },
  { id:'EastAsian', title:'East Asian', subtitle:'Tao & Confucian', color:'#1a3a5a' },
  { id:'Abrahamic', title:'Abrahamic', subtitle:'Islam, Judaism', color:'#2a2a4a' },
];

const PERSPECTIVES = [
  { id:'Standard', name:'Standard (Neutral)' },
  { id:'Jewish', name:'Jewish (Rabbinic)' },
  { id:'Christian', name:'Christian' },
  { id:'Islamic', name:'Islamic' },
  { id:'Secular', name:'Secular Historical' },
  { id:'Gnostic', name:'Gnostic' },
];

const VERSIONS = [
  { id:'kjv', name:'KJV' },
  { id:'web', name:'WEB' },
  { id:'bbe', name:'BBE' },
  { id:'asv', name:'ASV' },
];

/* ═══════════════════════════════════════════════════════
   SECTION 2 — API HELPERS (Bible API + AI stubs)
   ═══════════════════════════════════════════════════════ */

// In-memory cache to avoid repeat API calls
const chapterCache = {};
const verseCache = {};

async function fetchChapterViaAI(book, chapter, version = 'kjv') {
  const cacheKey = `${book}_${chapter}_${version}`;
  if (chapterCache[cacheKey]) return { error: null, data: chapterCache[cacheKey] };

  const versionName = { kjv: 'King James Version (KJV)', web: 'World English Bible (WEB)', bbe: 'Bible in Basic English (BBE)', asv: 'American Standard Version (ASV)' }[version] || 'King James Version (KJV)';

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        messages: [{
          role: "user",
          content: `Return the complete text of ${book} Chapter ${chapter} from the ${versionName} Bible translation. Return ONLY a JSON array, no markdown, no backticks, no explanation. Each element: {"v": <verse_number>, "text": "<exact verse text>"}. Example: [{"v":1,"text":"In the beginning..."},{"v":2,"text":"And the earth..."}]. Return every single verse in the chapter. Be as accurate as possible to the ${versionName} text.`
        }],
      })
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      return { error: `API ${response.status}: ${errText.slice(0, 100)}`, data: null };
    }

    const data = await response.json();
    const rawText = data.content?.find(c => c.type === 'text')?.text || '';

    // Clean any markdown fencing
    const cleaned = rawText.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();

    const verses = JSON.parse(cleaned);
    if (!Array.isArray(verses) || verses.length === 0) {
      return { error: 'Empty response from AI', data: null };
    }

    const formatted = verses.map(v => ({
      v: v.v || v.verse || 0,
      text: (v.text || '').trim(),
      ref: `${book} ${chapter}`
    }));

    chapterCache[cacheKey] = formatted;
    return { error: null, data: formatted };
  } catch (err) {
    return { error: err.message || 'Request failed', data: null };
  }
}

async function fetchChapterViaAPI(book, chapter, version = 'kjv') {
  const target = LIBRARY.find(b => b.name === book);
  if (!target?.hasAlts) return { error: 'no-api', data: null };
  const qVer = target.testament === 'Apocrypha' ? 'web' : version;
  const bookParam = book.replace(/ /g, '+');
  const url = `https://bible-api.com/${bookParam}+${chapter}?translation=${qVer}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return { error: `HTTP ${res.status}`, data: null };
    const json = await res.json();
    if (!json.verses || json.verses.length === 0) return { error: 'empty', data: null };
    const data = json.verses.map(v => ({ v: v.verse, text: v.text, ref: json.reference }));
    const cacheKey = `${book}_${chapter}_${version}`;
    chapterCache[cacheKey] = data;
    return { error: null, data };
  } catch (err) {
    return { error: err.message || 'Network error', data: null };
  }
}

async function fetchChapter(book, chapter, version = 'kjv') {
  const target = LIBRARY.find(b => b.name === book);
  if (!target?.hasAlts && !target) return { error: 'no-api', data: null };

  // Try bible-api.com first (works outside canvas), then fall back to Anthropic API
  if (target?.hasAlts) {
    const apiResult = await fetchChapterViaAPI(book, chapter, version);
    if (apiResult.data) return apiResult;
  }

  // Fallback: use Anthropic API (works inside canvas)
  return await fetchChapterViaAI(book, chapter, version);
}

async function fetchVerse(book, chapter, verse, version = 'kjv') {
  const vCacheKey = `${book}_${chapter}_${verse}_${version}`;
  if (verseCache[vCacheKey]) return verseCache[vCacheKey];

  // First check if we already have the chapter cached
  const chCacheKey = `${book}_${chapter}_${version}`;
  if (chapterCache[chCacheKey]) {
    const found = chapterCache[chCacheKey].find(v => v.v === verse);
    if (found) { verseCache[vCacheKey] = found.text; return found.text; }
  }

  // Try bible-api.com
  const target = LIBRARY.find(b => b.name === book);
  if (target?.hasAlts) {
    const qVer = target.testament === 'Apocrypha' ? 'web' : version;
    const bookParam = book.replace(/ /g, '+');
    try {
      const res = await fetch(`https://bible-api.com/${bookParam}+${chapter}:${verse}?translation=${qVer}`);
      const json = await res.json();
      if (json.text) { verseCache[vCacheKey] = json.text; return json.text; }
    } catch {}
  }

  // Fallback: fetch full chapter via AI and extract verse
  const result = await fetchChapterViaAI(book, chapter, version);
  if (result.data) {
    const found = result.data.find(v => v.v === verse);
    if (found) { verseCache[vCacheKey] = found.text; return found.text; }
  }
  return null;
}

/* ═══════════════════════════════════════════════════════
   SECTION 2b — AI HELPERS & NEW CONSTANTS
   ═══════════════════════════════════════════════════════ */

const ANALYSIS_PERSPECTIVES = [
  { id: 'Jewish', name: 'Jewish (Rabbinic)', icon: '✡️', color: '#4a7c59' },
  { id: 'Islamic', name: 'Islamic (Quranic)', icon: '☪️', color: '#1a5c8a' },
  { id: 'Hindu', name: 'Hindu (Vedantic)', icon: '🕉️', color: '#c97c2a' },
  { id: 'Buddhist', name: 'Buddhist', icon: '☸️', color: '#7a5c2a' },
  { id: 'SecularHistorical', name: 'Secular Historical', icon: '🏛️', color: '#4a4a7c' },
  { id: 'AncientNearEast', name: 'Ancient Near East', icon: '⚱️', color: '#7c4a1a' },
  { id: 'EarlyChristian', name: 'Early Christian (Patristic)', icon: '✝️', color: '#6a1a1a' },
];

const TITLES = [
  { name: 'Seeker', min: 0, max: 9, color: '#9a9690', icon: '📖' },
  { name: 'Disciple', min: 10, max: 49, color: '#5a8a5a', icon: '🌿' },
  { name: 'Scholar', min: 50, max: 149, color: '#4a7aaa', icon: '📜' },
  { name: 'Sage', min: 150, max: 499, color: '#c9a84c', icon: '⭐' },
  { name: 'Master', min: 500, max: Infinity, color: '#e8a84c', icon: '👑' },
];

const BADGES = [
  { id: 'first_read', name: 'First Light', desc: 'Read your first chapter', icon: '🕯️', threshold: 1, type: 'chapters' },
  { id: 'ten_chapters', name: 'Devoted Reader', desc: 'Read 10 chapters', icon: '📚', threshold: 10, type: 'chapters' },
  { id: 'fifty_chapters', name: 'Deep Diver', desc: 'Read 50 chapters', icon: '🌊', threshold: 50, type: 'chapters' },
  { id: 'genesis', name: 'In the Beginning', desc: 'Finish Genesis', icon: '🌌', threshold: 50, type: 'book_genesis' },
  { id: 'psalms', name: 'Psalmist', desc: 'Read any Psalm', icon: '🎵', threshold: 1, type: 'book_psalms' },
];

const simplifiedCache = {};

async function askAI(userMessages, systemPrompt) {
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: systemPrompt,
        messages: userMessages,
      })
    });
    if (!response.ok) {
      const err = await response.text().catch(() => '');
      return { error: `API ${response.status}`, text: null };
    }
    const data = await response.json();
    const text = data.content?.find(c => c.type === 'text')?.text || '';
    return { error: null, text };
  } catch (err) {
    return { error: err.message || 'Request failed', text: null };
  }
}

async function simplifyChapter(book, chapter, verses) {
  const key = `${book}_${chapter}`;
  if (simplifiedCache[key]) return simplifiedCache[key];
  const verseText = verses.map(v => `${v.v}. ${v.text}`).join('\n');
  const result = await askAI(
    [{ role: 'user', content: `Rewrite these verses in modern, plain English. Keep verse numbers. Return JSON array like [{"v":1,"text":"modern text"},...]\n\n${verseText}` }],
    'You rewrite ancient scripture in clear modern English. Preserve meaning, remove archaic words. Return only valid JSON.'
  );
  if (result.text) {
    try {
      const cleaned = result.text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length > 0) {
        simplifiedCache[key] = parsed;
        return parsed;
      }
    } catch {}
  }
  return null;
}

/* ═══════════════════════════════════════════════════════
   SECTION 3 — HOOKS
   ═══════════════════════════════════════════════════════ */

function useChapterContent(book, chapter, version) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    if (!book || !chapter) return;
    setLoading(true);
    setData(null);
    setError(null);

    (async () => {
      const target = LIBRARY.find(b => b.name === book);

      // For non-biblical texts without hasAlts, go straight to AI
      if (target && !target.hasAlts) {
        const aiResult = await fetchChapterViaAI(book, chapter, version);
        if (!active) return;
        if (aiResult.data) {
          setData(aiResult.data);
        } else {
          setError(aiResult.error || 'Could not load text');
        }
        setLoading(false);
        return;
      }

      const result = await fetchChapter(book, chapter, version);
      if (!active) return;
      
      if (result.data && result.data.length > 0) {
        setData(result.data);
        setError(null);
      } else {
        setData(null);
        setError(result.error || 'Failed to load chapter');
      }
      setLoading(false);
    })();

    return () => { active = false; };
  }, [book, chapter, version, retryCount]);

  const retry = useCallback(() => setRetryCount(c => c + 1), []);

  return { data, loading, error, retry };
}

function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initial;
    } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }, [key, val]);
  return [val, setVal];
}

/* ═══════════════════════════════════════════════════════
   SECTION 4 — SHARED UI COMPONENTS
   ═══════════════════════════════════════════════════════ */

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Instrument+Sans:wght@400;500;600;700&display=swap');

:root {
  --font-display: 'Cormorant Garamond', serif;
  --font-body: 'Instrument Sans', system-ui, sans-serif;
  --gold: #c9a84c;
  --gold-dim: #8a7533;
  --bg: #0d0d0f;
  --bg-card: #141418;
  --bg-elevated: #1a1a20;
  --bg-hover: #1f1f28;
  --border: #2a2a35;
  --border-light: #3a3a48;
  --text-primary: #e8e4dd;
  --text-secondary: #9a9690;
  --text-muted: #5a5854;
  --messianic: #c9a84c;
  --era-line: #2a2a35;
  --accent-red: #8b3a3a;
  --accent-blue: #3a4a6a;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--bg); color: var(--text-primary); font-family: var(--font-body); }

.app { min-height: 100vh; background: var(--bg); }

/* Scrollbar */
::-webkit-scrollbar { width: 5px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

/* Animations */
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes slideIn { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
@keyframes glow { 0%,100% { box-shadow: 0 0 4px var(--gold-dim); } 50% { box-shadow: 0 0 16px var(--gold); } }

.fade-in { animation: fadeIn 0.4s ease-out; }
.slide-in { animation: slideIn 0.35s cubic-bezier(0.16,1,0.3,1); }
.slide-up { animation: slideUp 0.4s cubic-bezier(0.16,1,0.3,1); }

/* Typography */
.font-display { font-family: var(--font-display); }
.font-body { font-family: var(--font-body); }

/* Messianic glow node */
.messianic-node { border: 1.5px solid var(--messianic); box-shadow: 0 0 8px rgba(201,168,76,0.2); }
.messianic-node:hover { box-shadow: 0 0 16px rgba(201,168,76,0.35); }

/* Tree connector lines */
.tree-line { border-left: 2px solid var(--era-line); }
.tree-line-h { border-top: 2px solid var(--era-line); }
`;

const lightCss = `
:root.theme-light {
  --bg: #f5f0e8; --bg-card: #fff; --bg-elevated: #ede8df; --bg-hover: #e4ddd2;
  --border: #d8d0c0; --border-light: #c8c0b0;
  --text-primary: #2a2520; --text-secondary: #5a5040; --text-muted: #9a9080;
}
`;
const greyCss = `
:root.theme-grey {
  --bg: #1c1c1e; --bg-card: #242426; --bg-elevated: #2c2c2e; --bg-hover: #333336;
  --border: #3a3a3c; --border-light: #48484a;
  --text-primary: #e0e0e0; --text-secondary: #a0a0a0; --text-muted: #666668;
}
`;

function MarkdownText({ text, className = '', style = {} }) {
  if (!text) return null;
  const lines = text.split('\n');
  return (
    <div className={className} style={{ lineHeight: 1.7, ...style }}>
      {lines.map((line, i) => {
        if (!line.trim()) return <br key={i} />;
        // Bold **text**
        const parsed = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>');
        if (line.startsWith('- ') || line.startsWith('• ')) {
          return <div key={i} style={{ paddingLeft: '1rem', marginBottom: '0.25rem' }}>
            <span style={{ color: 'var(--gold)', marginRight: '0.5rem' }}>·</span>
            <span dangerouslySetInnerHTML={{ __html: parsed.replace(/^[-•]\s*/, '') }} />
          </div>;
        }
        if (line.startsWith('### ')) return <p key={i} style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.25rem', color: 'var(--text-primary)' }} dangerouslySetInnerHTML={{ __html: parsed.replace(/^###\s*/, '') }} />;
        if (line.startsWith('## ')) return <p key={i} style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem', color: 'var(--text-primary)' }} dangerouslySetInnerHTML={{ __html: parsed.replace(/^##\s*/, '') }} />;
        return <p key={i} style={{ marginBottom: '0.2rem' }} dangerouslySetInnerHTML={{ __html: parsed }} />;
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   SECTION 5 — LINEAGE EXPLORER COMPONENTS
   ═══════════════════════════════════════════════════════ */

function PersonCard({ person, isSelected, onClick, compact = false }) {
  const era = ERAS.find(e => e.id === person.era);
  const isMess = person.messianic;

  if (compact) {
    return (
      <button
        onClick={() => onClick(person)}
        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
          isSelected
            ? 'border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]'
            : isMess
            ? 'border-[var(--gold-dim)]/40 bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--gold-dim)]'
            : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-light)]'
        }`}
        style={{ fontFamily: 'var(--font-body)' }}
      >
        {person.name}
      </button>
    );
  }

  return (
    <div
      onClick={() => onClick(person)}
      className={`group relative cursor-pointer rounded-xl p-4 border transition-all duration-200 ${
        isSelected
          ? 'border-[var(--gold)] bg-[var(--gold)]/5 shadow-lg shadow-[var(--gold)]/10'
          : isMess
          ? 'messianic-node bg-[var(--bg-card)] hover:bg-[var(--bg-hover)]'
          : 'border-[var(--border)] bg-[var(--bg-card)] hover:border-[var(--border-light)] hover:bg-[var(--bg-hover)]'
      }`}
      style={{ minWidth: compact ? 'auto' : '200px' }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {isMess && <div className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] flex-shrink-0" />}
            <h3 className="font-display text-lg font-bold leading-tight truncate" style={{ color: isMess ? 'var(--gold)' : 'var(--text-primary)' }}>
              {person.name}
            </h3>
          </div>
          {person.age && (
            <p className="text-[11px] font-body" style={{ color: 'var(--text-muted)' }}>
              Lived {person.age} years
            </p>
          )}
          {era && (
            <span
              className="inline-block mt-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider"
              style={{ background: era.color + '40', color: 'var(--text-secondary)' }}
            >
              {era.name}
            </span>
          )}
        </div>
        <ChevronRight size={14} className="flex-shrink-0 mt-1 opacity-30 group-hover:opacity-70 transition-opacity" style={{ color: 'var(--text-muted)' }} />
      </div>
    </div>
  );
}

function PersonDetail({ person, onClose, onSelectPerson }) {
  if (!person) return null;
  const era = ERAS.find(e => e.id === person.era);
  const children = LINEAGE.filter(p => p.parent === person.id);
  const parent = person.parent ? LINEAGE.find(p => p.id === person.parent) : null;
  const spouses = (person.spouse || []).map(sid => LINEAGE.find(p => p.id === sid)).filter(Boolean);

  return (
    <div className="fade-in" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
      {/* Header */}
      <div className="relative p-6 pb-4" style={{ background: era ? era.color + '30' : 'var(--bg-elevated)' }}>
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/5 transition-colors">
          <X size={16} style={{ color: 'var(--text-muted)' }} />
        </button>
        <div className="flex items-center gap-2 mb-1">
          {person.messianic && <div className="w-2 h-2 rounded-full" style={{ background: 'var(--gold)', boxShadow: '0 0 8px var(--gold)' }} />}
          <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>
            {person.messianic ? 'Messianic Line' : era?.name || 'Biblical Figure'}
          </span>
        </div>
        <h2 className="font-display text-3xl font-bold mb-1" style={{ color: person.messianic ? 'var(--gold)' : 'var(--text-primary)' }}>
          {person.name}
        </h2>
        {person.age && (
          <p className="text-sm font-body" style={{ color: 'var(--text-secondary)' }}>
            Lived {person.age} years
          </p>
        )}
      </div>

      <div className="p-6 space-y-5">
        {/* Summary */}
        {person.summary && (
          <p className="font-display text-base leading-relaxed italic" style={{ color: 'var(--text-secondary)' }}>
            {person.summary}
          </p>
        )}
        {person.significance && (
          <div className="p-3 rounded-lg" style={{ background: 'var(--gold)' + '10', border: '1px solid var(--gold)' + '20' }}>
            <p className="text-sm font-body" style={{ color: 'var(--gold)' }}>{person.significance}</p>
          </div>
        )}

        {/* References */}
        {person.refs?.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider mb-2 font-body" style={{ color: 'var(--text-muted)' }}>
              Scripture References
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {person.refs.map((ref, i) => (
                <span key={i} className="px-2 py-1 rounded-md text-xs font-body" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                  {ref}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Family */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider mb-2 font-body" style={{ color: 'var(--text-muted)' }}>
            Family Connections
          </h4>
          <div className="space-y-2">
            {parent && (
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider w-16 shrink-0 font-body" style={{ color: 'var(--text-muted)' }}>Father</span>
                <button onClick={() => onSelectPerson(parent)} className="text-sm font-body hover:underline" style={{ color: 'var(--gold)' }}>{parent.name}</button>
              </div>
            )}
            {spouses.map(sp => (
              <div key={sp.id} className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider w-16 shrink-0 font-body" style={{ color: 'var(--text-muted)' }}>Spouse</span>
                <button onClick={() => onSelectPerson(sp)} className="text-sm font-body hover:underline" style={{ color: 'var(--text-secondary)' }}>{sp.name}</button>
              </div>
            ))}
            {children.length > 0 && (
              <div className="flex items-start gap-2">
                <span className="text-[10px] uppercase tracking-wider w-16 shrink-0 pt-1 font-body" style={{ color: 'var(--text-muted)' }}>Children</span>
                <div className="flex flex-wrap gap-1">
                  {children.map(ch => (
                    <button key={ch.id} onClick={() => onSelectPerson(ch)} className="px-2 py-1 rounded-md text-xs font-body hover:bg-white/5 transition-colors" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: ch.messianic ? 'var(--gold)' : 'var(--text-secondary)' }}>
                      {ch.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function LineageExplorer({ onNavigateToRef }) {
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [expandedEras, setExpandedEras] = useState({ creation: true, patriarchs: true });
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('tree'); // 'tree' | 'messianic' | 'search'
  const scrollRef = useRef(null);

  const messianicLine = useMemo(() => LINEAGE.filter(p => p.messianic), []);
  
  const filteredPeople = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return LINEAGE.filter(p => p.name.toLowerCase().includes(q) || (p.summary || '').toLowerCase().includes(q));
  }, [searchQuery]);

  const toggleEra = (eraId) => setExpandedEras(prev => ({ ...prev, [eraId]: !prev[eraId] }));
  
  const handleSelectPerson = (person) => {
    setSelectedPerson(person);
    if (person.era && !expandedEras[person.era]) {
      setExpandedEras(prev => ({ ...prev, [person.era]: true }));
    }
  };

  return (
    <div className="flex flex-col h-full" style={{ minHeight: 'calc(100vh - 56px)' }}>
      {/* Header */}
      <div className="px-4 pt-5 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--gold)' + '20' }}>
              <GitBranch size={16} style={{ color: 'var(--gold)' }} />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Lineage Explorer</h1>
              <p className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>Adam to Jesus — The Messianic Line</p>
            </div>
          </div>
          
          {/* Search + View Toggle */}
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); if (e.target.value) setViewMode('search'); else setViewMode('tree'); }}
                placeholder="Search people..."
                className="w-full pl-9 pr-3 py-2 rounded-lg text-sm font-body focus:outline-none focus:ring-1"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', focusRingColor: 'var(--gold)' }}
              />
            </div>
            <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
              {[['tree', 'Era View'], ['messianic', 'Line']].map(([mode, label]) => (
                <button
                  key={mode}
                  onClick={() => { setViewMode(mode); setSearchQuery(''); }}
                  className="px-3 py-2 text-xs font-semibold font-body transition-colors"
                  style={{
                    background: viewMode === mode ? 'var(--gold)' + '20' : 'var(--bg-elevated)',
                    color: viewMode === mode ? 'var(--gold)' : 'var(--text-muted)'
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto" ref={scrollRef}>
        <div className="max-w-6xl mx-auto p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Left: Tree / List */}
            <div className="flex-1 min-w-0">
              {viewMode === 'search' && searchQuery && (
                <div className="space-y-2 fade-in">
                  <p className="text-xs font-body mb-3" style={{ color: 'var(--text-muted)' }}>
                    {filteredPeople.length} result{filteredPeople.length !== 1 ? 's' : ''} for "{searchQuery}"
                  </p>
                  {filteredPeople.map(p => (
                    <PersonCard key={p.id} person={p} isSelected={selectedPerson?.id === p.id} onClick={handleSelectPerson} />
                  ))}
                  {filteredPeople.length === 0 && (
                    <div className="text-center py-12">
                      <Search size={32} className="mx-auto mb-3 opacity-20" />
                      <p className="text-sm font-body" style={{ color: 'var(--text-muted)' }}>No matches found</p>
                    </div>
                  )}
                </div>
              )}

              {viewMode === 'messianic' && (
                <div className="space-y-1 fade-in">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2 h-2 rounded-full" style={{ background: 'var(--gold)' }} />
                    <span className="text-xs font-semibold uppercase tracking-wider font-body" style={{ color: 'var(--gold)' }}>
                      Direct Messianic Line — {messianicLine.length} Generations
                    </span>
                  </div>
                  {messianicLine.map((person, i) => (
                    <div key={person.id} className="flex items-stretch">
                      <div className="flex flex-col items-center w-8 shrink-0">
                        <div className="w-2.5 h-2.5 rounded-full border-2 shrink-0" style={{ borderColor: 'var(--gold)', background: selectedPerson?.id === person.id ? 'var(--gold)' : 'var(--bg)' }} />
                        {i < messianicLine.length - 1 && <div className="flex-1 w-px" style={{ background: 'var(--gold)' + '40' }} />}
                      </div>
                      <div className="flex-1 pb-1">
                        <PersonCard person={person} isSelected={selectedPerson?.id === person.id} onClick={handleSelectPerson} compact />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {viewMode === 'tree' && (
                <div className="space-y-3 fade-in">
                  {ERAS.map(era => {
                    const people = LINEAGE.filter(p => p.era === era.id);
                    if (people.length === 0) return null;
                    const isExpanded = expandedEras[era.id];
                    const messCount = people.filter(p => p.messianic).length;

                    return (
                      <div key={era.id} className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)', background: 'var(--bg-card)' }}>
                        <button
                          onClick={() => toggleEra(era.id)}
                          className="w-full flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 rounded-sm" style={{ background: era.color }} />
                            <div className="text-left">
                              <h3 className="font-display text-base font-bold" style={{ color: 'var(--text-primary)' }}>{era.name}</h3>
                              <span className="text-[10px] font-body" style={{ color: 'var(--text-muted)' }}>{era.range} · {people.length} people · {messCount} in line</span>
                            </div>
                          </div>
                          {isExpanded ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
                        </button>
                        
                        {isExpanded && (
                          <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-2 fade-in">
                            {people.map(p => (
                              <PersonCard key={p.id} person={p} isSelected={selectedPerson?.id === p.id} onClick={handleSelectPerson} />
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Detail Panel */}
            <div className="lg:w-[380px] shrink-0">
              <div className="lg:sticky lg:top-4">
                {selectedPerson ? (
                  <PersonDetail
                    person={selectedPerson}
                    onClose={() => setSelectedPerson(null)}
                    onSelectPerson={handleSelectPerson}
                  />
                ) : (
                  <div className="rounded-xl p-8 text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                    <Users size={36} className="mx-auto mb-3" style={{ color: 'var(--text-muted)', opacity: 0.4 }} />
                    <p className="font-display text-lg mb-1" style={{ color: 'var(--text-muted)' }}>Select a person</p>
                    <p className="text-xs font-body" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>Click any name to view their profile, lineage, and scripture references</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   SECTION 6 — READER & LIBRARY COMPONENTS
   ═══════════════════════════════════════════════════════ */

function HomeView({ lastRead, onNav, readCount, history }) {
  const title = TITLES.find(t => readCount >= t.min && readCount <= t.max) || TITLES[0];
  const nextTitle = TITLES.find(t => t.min > readCount);
  const earnedBadges = BADGES.filter(b => {
    if (b.type === 'chapters') return readCount >= b.threshold;
    return false;
  });
  const progressToNext = nextTitle ? Math.min(100, Math.round(((readCount - title.min) / (nextTitle.min - title.min)) * 100)) : 100;

  return (
    <div className="max-w-lg mx-auto p-6 fade-in" style={{ minHeight: 'calc(100vh - 56px)' }}>
      <div className="text-center py-6">
        <h2 className="font-display text-4xl font-bold mb-1" style={{ color: 'var(--gold)' }}>Lumina Nexus</h2>
        <p className="font-display italic text-sm" style={{ color: 'var(--text-muted)' }}>"Thy word is a lamp unto my feet..."</p>
      </div>

      {/* Title & Progress Card */}
      <div className="rounded-2xl p-5 mb-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-[10px] font-body uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Your Title</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span style={{ fontSize: '1.2rem' }}>{title.icon}</span>
              <span className="font-display text-xl font-bold" style={{ color: title.color }}>{title.name}</span>
            </div>
          </div>
          <div className="text-right">
            <span className="font-display text-3xl font-bold" style={{ color: 'var(--gold)' }}>{readCount}</span>
            <p className="text-[10px] font-body" style={{ color: 'var(--text-muted)' }}>chapters read</p>
          </div>
        </div>
        {nextTitle && (
          <>
            <div className="w-full rounded-full overflow-hidden mb-1" style={{ height: '4px', background: 'var(--bg-elevated)' }}>
              <div style={{ width: `${progressToNext}%`, height: '100%', background: 'var(--gold)', transition: 'width 0.5s ease', borderRadius: '9999px' }} />
            </div>
            <p className="text-[10px] font-body" style={{ color: 'var(--text-muted)' }}>
              {nextTitle.min - readCount} more to become a <span style={{ color: nextTitle.color }}>{nextTitle.name}</span>
            </p>
          </>
        )}
        {earnedBadges.length > 0 && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {earnedBadges.map(b => (
              <div key={b.id} title={b.desc} className="flex items-center gap-1 px-2 py-1 rounded-lg"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.9rem' }}>{b.icon}</span>
                <span className="text-[10px] font-body font-semibold" style={{ color: 'var(--text-secondary)' }}>{b.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {lastRead ? (
        <div
          className="rounded-2xl p-6 mb-6 cursor-pointer hover:scale-[1.01] transition-transform"
          style={{ background: 'linear-gradient(135deg, var(--bg-card), var(--bg-elevated))', border: '1px solid var(--border)' }}
          onClick={() => onNav('read', { book: lastRead.book, chapter: lastRead.chapter })}
        >
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest mb-2 font-body" style={{ color: 'var(--text-muted)' }}>
            <History size={12} /> Continue Reading
          </div>
          <h3 className="font-display text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>{lastRead.book}</h3>
          <p className="text-sm font-body" style={{ color: 'var(--text-secondary)' }}>Chapter {lastRead.chapter}</p>
        </div>
      ) : (
        <div className="rounded-2xl p-8 text-center mb-6 cursor-pointer" style={{ border: '1px dashed var(--border)', background: 'var(--bg-card)' }} onClick={() => onNav('library')}>
          <BookOpen size={32} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
          <p className="text-sm font-body" style={{ color: 'var(--text-muted)' }}>Start Reading</p>
        </div>
      )}

      {/* History scroll */}
      {history.length > 0 && (
        <div className="mb-6">
          <h3 className="text-[10px] font-semibold uppercase tracking-widest mb-3 px-1 font-body" style={{ color: 'var(--text-muted)' }}>Recently Viewed</h3>
          <div className="flex overflow-x-auto gap-3 pb-3 -mx-2 px-2" style={{ scrollbarWidth: 'none' }}>
            {history.map((item, i) => (
              <div
                key={i}
                onClick={() => onNav('read', { book: item.book, chapter: item.chapter })}
                className="flex-shrink-0 w-36 p-3 rounded-xl cursor-pointer hover:bg-white/[0.02] transition-colors"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
              >
                <h4 className="font-display font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{item.book}</h4>
                <p className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>Ch {item.chapter}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: Library, label: 'Library', view: 'library' },
          { icon: GitBranch, label: 'Lineage', view: 'lineage' },
          { icon: Bookmark, label: 'Notes', view: 'notes' },
          { icon: Search, label: 'Search', view: 'search' },
        ].map(({ icon: Icon, label, view }) => (
          <button
            key={view}
            onClick={() => onNav(view)}
            className="flex flex-col items-center justify-center p-5 rounded-xl transition-all hover:bg-white/[0.02]"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
          >
            <Icon size={24} className="mb-2" style={{ color: 'var(--text-muted)' }} />
            <span className="text-sm font-semibold font-body" style={{ color: 'var(--text-primary)' }}>{label}</span>
          </button>
        ))}
      </div>

      {/* Stats */}
      {readCount > 0 && (
        <div className="mt-6 p-4 rounded-xl text-center" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center justify-center gap-2">
            <Award size={16} style={{ color: 'var(--gold)' }} />
            <span className="text-sm font-body font-semibold" style={{ color: 'var(--text-secondary)' }}>{readCount} chapters read</span>
          </div>
        </div>
      )}
    </div>
  );
}

function LibraryView({ onNav }) {
  return (
    <div className="max-w-3xl mx-auto p-4 fade-in">
      <h2 className="font-display text-2xl font-bold mb-4 ml-1" style={{ color: 'var(--text-primary)' }}>Collections</h2>
      <div className="space-y-3">
        {COLLECTIONS.map(c => {
          const count = LIBRARY.filter(b => b.testament === c.id).length;
          return (
            <button
              key={c.id}
              onClick={() => onNav('collection', { id: c.id })}
              className="w-full rounded-xl p-5 flex items-center justify-between transition-all hover:scale-[1.005] group"
              style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}cc)`, border: '1px solid var(--border)' }}
            >
              <div className="text-left">
                <span className="text-[9px] font-semibold uppercase tracking-widest font-body" style={{ color: 'rgba(255,255,255,0.4)' }}>Collection</span>
                <h3 className="font-display text-xl font-bold text-white">{c.title}</h3>
                <p className="text-xs font-body" style={{ color: 'rgba(255,255,255,0.5)' }}>{c.subtitle} · {count} texts</p>
              </div>
              <ChevronRight size={18} className="text-white/30 group-hover:text-white/60 transition-colors" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CollectionView({ collectionId, onNav }) {
  const books = LIBRARY.filter(b => b.testament === collectionId);
  const info = COLLECTIONS.find(c => c.id === collectionId);

  return (
    <div className="max-w-4xl mx-auto p-4 fade-in">
      <div className="mb-4 p-4 rounded-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{info?.title}</h2>
        <p className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>{info?.subtitle} · {books.length} texts</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {books.map(b => (
          <button
            key={b.name}
            onClick={() => b.available && onNav('chapters', { book: b.name })}
            className={`p-4 rounded-xl text-left transition-all group ${b.available ? 'hover:bg-white/[0.02]' : 'opacity-40'}`}
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center font-display font-bold" style={{ background: 'var(--bg-elevated)', color: b.available ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                {b.available ? b.name.charAt(0) : <Lock size={14} />}
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-display font-bold block truncate" style={{ color: 'var(--text-primary)' }}>{b.name}</span>
                <span className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>{b.chapters} chapters</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function ChapterSelectView({ book, onNav, readChapters, onToggleRead }) {
  const bookData = LIBRARY.find(b => b.name === book);
  if (!bookData) return null;

  return (
    <div className="max-w-4xl mx-auto p-4 fade-in">
      <div className="text-center mb-6 p-6 rounded-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <h2 className="font-display text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{book}</h2>
        <p className="text-xs font-body mt-1" style={{ color: 'var(--text-muted)' }}>{bookData.chapters} chapters</p>
      </div>
      <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
        {Array.from({ length: bookData.chapters }, (_, i) => i + 1).map(n => {
          const isRead = readChapters[`${book}_${n}`];
          return (
            <div key={n} className="relative">
              <button
                onClick={() => onNav('read', { book, chapter: n })}
                className="w-full aspect-square flex items-center justify-center rounded-lg font-display font-bold text-lg transition-all hover:scale-105"
                style={{
                  background: isRead ? 'var(--gold)' + '10' : 'var(--bg-card)',
                  border: `1px solid ${isRead ? 'var(--gold)' + '30' : 'var(--border)'}`,
                  color: isRead ? 'var(--gold-dim)' : 'var(--text-primary)'
                }}
              >
                {n}
              </button>
              {isRead && (
                <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full flex items-center justify-center" style={{ background: 'var(--gold)', color: 'var(--bg)' }}>
                  <Check size={8} strokeWidth={3} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChapterAnalysisModal({ book, chapter, content, onClose, isPremium }) {
  const [selectedLens, setSelectedLens] = useState('SecularHistorical');
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    if (!isPremium) return;
    setLoading(true);
    setAnalysis('');
    const lens = ANALYSIS_PERSPECTIVES.find(p => p.id === selectedLens);
    const sample = content?.slice(0, 15).map(v => `${v.v}. ${v.text}`).join('\n') || '';
    const result = await askAI(
      [{ role: 'user', content: `Analyze ${book} Chapter ${chapter} from the ${lens.name} perspective. Cover: key themes, theological significance, controversial points, and what makes this text unique from this tradition's viewpoint.\n\nSample text:\n${sample}` }],
      `You are a comparative religion scholar specializing in ${lens.name}. Provide deep, scholarly analysis. Use markdown formatting with headers and bullet points.`
    );
    setAnalysis(result.text || `Error: ${result.error}`);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl fade-in" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
          <div>
            <h3 className="font-display text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Chapter Analysis</h3>
            <p className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>{book} Chapter {chapter}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/5"><X size={16} style={{ color: 'var(--text-muted)' }} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {!isPremium ? (
            <div className="py-12 text-center">
              <Crown size={36} className="mx-auto mb-3" style={{ color: 'var(--gold)', opacity: 0.6 }} />
              <p className="font-display text-lg mb-1" style={{ color: 'var(--text-primary)' }}>Premium Feature</p>
              <p className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>Upgrade to analyze entire chapters through different traditions</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {ANALYSIS_PERSPECTIVES.map(p => (
                  <button key={p.id} onClick={() => { setSelectedLens(p.id); setAnalysis(''); }}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-body text-left transition-all"
                    style={{ background: selectedLens === p.id ? p.color + '20' : 'var(--bg-card)', border: `1px solid ${selectedLens === p.id ? p.color : 'var(--border)'}`, color: 'var(--text-secondary)' }}>
                    <span>{p.icon}</span>{p.name}
                  </button>
                ))}
              </div>
              <button onClick={runAnalysis} disabled={loading}
                className="w-full py-3 rounded-xl font-body font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                style={{ background: 'var(--gold)', color: 'var(--bg)' }}>
                {loading ? <><Loader2 size={15} className="animate-spin" /> Analyzing chapter...</> : <><Sparkles size={15} /> Analyze Chapter</>}
              </button>
              {analysis && (
                <div className="p-4 rounded-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                  <MarkdownText text={analysis} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ReaderView({ book, chapter, version, onNav, onSelectVerse, readChapters, onToggleRead, isPremium }) {
  const { data: content, loading, error, retry } = useChapterContent(book, chapter, version);
  const bookData = LIBRARY.find(b => b.name === book);
  const isRead = readChapters[`${book}_${chapter}`];
  const [simpleMode, setSimpleMode] = useState(false);
  const [simplifiedContent, setSimplifiedContent] = useState(null);
  const [simplifying, setSimplifying] = useState(false);
  const [showChapterAnalysis, setShowChapterAnalysis] = useState(false);

  useEffect(() => { setSimplifiedContent(null); setSimpleMode(false); }, [book, chapter]);

  const toggleSimple = async () => {
    if (simpleMode) { setSimpleMode(false); return; }
    if (simplifiedContent) { setSimpleMode(true); return; }
    setSimplifying(true);
    const result = await simplifyChapter(book, chapter, content || []);
    setSimplifiedContent(result);
    setSimpleMode(true);
    setSimplifying(false);
  };

  const displayContent = simpleMode && simplifiedContent ? simplifiedContent : content;

  const handleNext = () => {
    if (!isRead) onToggleRead(book, chapter);
    if (bookData && chapter < bookData.chapters) {
      onNav('read', { book, chapter: chapter + 1 });
    } else {
      onNav('chapters', { book });
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 pb-32 slide-in">
      {/* Simple Mode + Analysis toolbar */}
      {content && !loading && !error && (
        <div className="flex items-center gap-2 mb-6 -mt-2">
          <button onClick={toggleSimple} disabled={simplifying}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-body font-semibold transition-all"
            style={{
              background: simpleMode ? 'var(--gold)' + '20' : 'var(--bg-elevated)',
              border: `1px solid ${simpleMode ? 'var(--gold)' : 'var(--border)'}`,
              color: simpleMode ? 'var(--gold)' : 'var(--text-muted)'
            }}>
            {simplifying ? <Loader2 size={12} className="animate-spin" /> : <Eye size={12} />}
            {simplifying ? 'Simplifying...' : simpleMode ? 'Simple ✓' : 'Simple Mode'}
          </button>
          <button onClick={() => setShowChapterAnalysis(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-body font-semibold transition-all"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: isPremium ? 'var(--text-muted)' : 'var(--text-muted)' }}>
            <Sparkles size={12} style={{ color: 'var(--gold)' }} />
            {isPremium ? 'Chapter Analysis' : '🔒 Chapter Analysis'}
          </button>
          {simpleMode && (
            <span className="text-[10px] font-body italic ml-auto" style={{ color: 'var(--text-muted)' }}>AI simplified text</span>
          )}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 size={24} className="animate-spin" style={{ color: 'var(--gold)' }} />
          <p className="text-sm font-display" style={{ color: 'var(--text-secondary)' }}>Loading {book} Chapter {chapter}...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-16 gap-4 fade-in">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent-red)30', border: '1px solid var(--accent-red)' }}>
            <XCircle size={20} style={{ color: '#e57373' }} />
          </div>
          <div className="text-center">
            <h3 className="font-display text-lg font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Unable to Load Chapter</h3>
            <p className="text-sm font-body" style={{ color: 'var(--text-secondary)' }}>Could not fetch {book} {chapter}</p>
            <p className="text-xs font-body mt-1" style={{ color: 'var(--text-muted)' }}>Error: {error}</p>
          </div>
          <button onClick={retry} className="px-6 py-2.5 rounded-xl font-body font-semibold text-sm flex items-center gap-2" style={{ background: 'var(--gold)', color: 'var(--bg)' }}>
            <ArrowRight size={14} className="rotate-[225deg]" /> Retry
          </button>
        </div>
      ) : (
        <div className="space-y-0.5">
          {displayContent?.map(v => (
            <div key={v.v} onClick={() => onSelectVerse(simpleMode ? { ...v, text: v.text } : v)}
              className="group relative p-4 -mx-4 rounded-xl cursor-pointer transition-all hover:bg-white/[0.02]"
              style={{ border: '1px solid transparent' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}>
              <div className="flex gap-4 items-baseline">
                <span className="text-xs font-body font-bold w-6 text-right shrink-0" style={{ color: 'var(--text-muted)' }}>{v.v}</span>
                <p className="text-lg leading-loose font-display" style={{ color: 'var(--text-primary)' }}>{v.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && content && (
        <div className="mt-12 pt-8 flex gap-3" style={{ borderTop: '1px solid var(--border)' }}>
          <button onClick={() => onToggleRead(book, chapter)}
            className="flex-1 py-3 rounded-xl font-body font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            style={{ background: isRead ? 'var(--gold)15' : 'var(--bg-elevated)', border: `1px solid ${isRead ? 'var(--gold)30' : 'var(--border)'}`, color: isRead ? 'var(--gold)' : 'var(--text-secondary)' }}>
            {isRead ? <CheckCircle size={16} /> : <Check size={16} />}
            {isRead ? 'Read ✓' : 'Mark Read'}
          </button>
          <button onClick={handleNext}
            className="flex-[2] py-3 rounded-xl font-body font-semibold text-sm flex items-center justify-center gap-2"
            style={{ background: 'var(--gold)', color: 'var(--bg)' }}>
            {bookData && chapter >= bookData.chapters ? 'Finish' : 'Next Chapter'}
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {showChapterAnalysis && (
        <ChapterAnalysisModal book={book} chapter={chapter} content={content} onClose={() => setShowChapterAnalysis(false)} isPremium={isPremium} />
      )}
    </div>
  );
}

function StudyModal({ verse, book, chapter, version, onClose, notes, onSaveNote, isPremium }) {
  const [mode, setMode] = useState('chat');
  const [noteText, setNoteText] = useState(notes[`${book}_${chapter}_${verse.v}`] || '');
  const [altTexts, setAltTexts] = useState({});
  const [loadingAlts, setLoadingAlts] = useState(false);
  const [saving, setSaving] = useState(false);
  // AI Chat state
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);
  // Analysis Lens state
  const [selectedLens, setSelectedLens] = useState(null);
  const [lensAnalysis, setLensAnalysis] = useState('');
  const [lensLoading, setLensLoading] = useState(false);

  useEffect(() => {
    const target = LIBRARY.find(b => b.name === book);
    if (!target?.hasAlts) return;
    setLoadingAlts(true);
    const versions = ['kjv', 'web', 'bbe', 'asv'];
    Promise.all(versions.map(async v => {
      const text = await fetchVerse(book, chapter, verse.v, v);
      return [v, text || 'Unavailable'];
    })).then(results => {
      const obj = {};
      results.forEach(([v, t]) => { obj[v] = t; });
      setAltTexts(obj);
      setLoadingAlts(false);
    });
  }, [book, chapter, verse.v]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const relatedPeople = useMemo(() => {
    const verseText = (verse.text || '').toLowerCase();
    return LINEAGE.filter(p => verseText.includes(p.name.toLowerCase().split(' ')[0].split('(')[0]));
  }, [verse.text]);

  const handleSave = async () => {
    setSaving(true);
    onSaveNote(`${book}_${chapter}_${verse.v}`, noteText);
    setTimeout(() => setSaving(false), 400);
  };

  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    const newMessages = [...chatMessages, { role: 'user', content: userMsg }];
    setChatMessages(newMessages);
    setChatLoading(true);
    const system = `You are a biblical scholar and spiritual guide. The user is studying ${book} ${chapter}:${verse.v} — "${verse.text}". Answer questions about this verse's historical context, linguistic roots, cross-references, and theological significance. Be insightful, concise, and use markdown for formatting (bold key terms, bullet lists for multiple points).`;
    const result = await askAI(newMessages.map(m => ({ role: m.role, content: m.content })), system);
    setChatMessages(prev => [...prev, { role: 'assistant', content: result.text || `Error: ${result.error}` }]);
    setChatLoading(false);
  };

  const runLensAnalysis = async () => {
    if (!selectedLens || lensLoading) return;
    setLensLoading(true);
    setLensAnalysis('');
    const lens = ANALYSIS_PERSPECTIVES.find(p => p.id === selectedLens);
    const system = `You are a comparative religion scholar. Analyze this scripture strictly from the ${lens.name} perspective. Show how this tradition interprets or relates to this text. Be scholarly and specific. Use markdown formatting.`;
    const result = await askAI([{ role: 'user', content: `Analyze ${book} ${chapter}:${verse.v} — "${verse.text}" from the ${lens.name} perspective.` }], system);
    setLensAnalysis(result.text || `Error: ${result.error}`);
    setLensLoading(false);
  };

  const TABS = [
    { id: 'chat', label: 'AI Chat' },
    { id: 'lens', label: isPremium ? 'Analysis Lens' : '🔒 Lens' },
    { id: 'translations', label: 'Translations' },
    { id: 'notes', label: 'Notes' },
    { id: 'lineage', label: 'Lineage' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="w-full md:w-[520px] h-full flex flex-col slide-up md:slide-in" style={{ background: 'var(--bg)', borderLeft: '1px solid var(--border)' }}>
        {/* Header */}
        <div className="px-4 py-3 flex items-center justify-between shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
          <span className="text-xs font-semibold uppercase tracking-widest font-body" style={{ color: 'var(--text-muted)' }}>
            {book} {chapter}:{verse.v}
          </span>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
            <X size={16} style={{ color: 'var(--text-muted)' }} />
          </button>
        </div>

        {/* Verse Text */}
        <div className="px-5 py-4 shrink-0" style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
          <p className="font-display text-lg leading-relaxed" style={{ color: 'var(--text-primary)' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontFamily: 'var(--font-body)', marginRight: '0.5rem' }}>{verse.v}</span>
            {verse.text}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex shrink-0 overflow-x-auto" style={{ borderBottom: '1px solid var(--border)', scrollbarWidth: 'none' }}>
          {TABS.map(({ id, label }) => (
            <button key={id} onClick={() => setMode(id)}
              className="flex-shrink-0 px-4 py-3 text-xs font-semibold font-body transition-colors whitespace-nowrap"
              style={{ color: mode === id ? 'var(--gold)' : 'var(--text-muted)', borderBottom: mode === id ? '2px solid var(--gold)' : '2px solid transparent' }}>
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* AI CHAT TAB */}
          {mode === 'chat' && (
            <div className="flex flex-col h-full">
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatMessages.length === 0 && (
                  <div className="py-8 text-center">
                    <Sparkles size={28} className="mx-auto mb-3" style={{ color: 'var(--gold)', opacity: 0.6 }} />
                    <p className="font-display text-base mb-1" style={{ color: 'var(--text-secondary)' }}>Ask anything about this verse</p>
                    <p className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>Context, history, language, cross-references...</p>
                    <div className="mt-4 space-y-2">
                      {['What is the historical context?', 'What does this mean linguistically?', 'What other verses connect to this?'].map(q => (
                        <button key={q} onClick={() => { setChatInput(q); }}
                          className="block w-full text-left px-3 py-2 rounded-lg text-xs font-body transition-colors hover:bg-white/5"
                          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} fade-in`}>
                    <div className="max-w-[85%] rounded-xl px-4 py-3"
                      style={{
                        background: msg.role === 'user' ? 'var(--gold)' : 'var(--bg-card)',
                        border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
                        color: msg.role === 'user' ? 'var(--bg)' : 'var(--text-primary)',
                      }}>
                      {msg.role === 'assistant'
                        ? <MarkdownText text={msg.content} style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }} />
                        : <p className="text-sm font-body">{msg.content}</p>
                      }
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start fade-in">
                    <div className="px-4 py-3 rounded-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                      <div className="flex gap-1 items-center">
                        <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--gold)' }} />
                        <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--gold)', animationDelay: '0.15s' }} />
                        <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--gold)', animationDelay: '0.3s' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              {/* Chat Input */}
              <div className="p-3 shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
                <div className="flex gap-2">
                  <input value={chatInput} onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendChat()}
                    placeholder="Ask about this verse..."
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-body focus:outline-none"
                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)' }} />
                  <button onClick={sendChat} disabled={chatLoading || !chatInput.trim()}
                    className="p-2.5 rounded-xl transition-all disabled:opacity-40"
                    style={{ background: 'var(--gold)', color: 'var(--bg)' }}>
                    <Send size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ANALYSIS LENS TAB */}
          {mode === 'lens' && (
            <div className="p-4 space-y-4 fade-in">
              {!isPremium ? (
                <div className="py-12 text-center">
                  <Crown size={36} className="mx-auto mb-3" style={{ color: 'var(--gold)', opacity: 0.6 }} />
                  <p className="font-display text-lg mb-1" style={{ color: 'var(--text-primary)' }}>Premium Feature</p>
                  <p className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>Analysis Lens lets you view any text through different religious and historical traditions</p>
                </div>
              ) : (
                <>
                  <div>
                    <p className="text-xs font-body mb-3" style={{ color: 'var(--text-muted)' }}>Select a tradition to analyze this verse:</p>
                    <div className="space-y-2">
                      {ANALYSIS_PERSPECTIVES.map(p => (
                        <button key={p.id} onClick={() => { setSelectedLens(p.id); setLensAnalysis(''); }}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-body font-medium text-left transition-all"
                          style={{
                            background: selectedLens === p.id ? p.color + '20' : 'var(--bg-card)',
                            border: `1px solid ${selectedLens === p.id ? p.color : 'var(--border)'}`,
                            color: selectedLens === p.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                          }}>
                          <span style={{ fontSize: '1rem' }}>{p.icon}</span>
                          {p.name}
                          {selectedLens === p.id && <Check size={14} style={{ marginLeft: 'auto', color: p.color }} />}
                        </button>
                      ))}
                    </div>
                  </div>
                  {selectedLens && (
                    <button onClick={runLensAnalysis} disabled={lensLoading}
                      className="w-full py-3 rounded-xl font-body font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                      style={{ background: 'var(--gold)', color: 'var(--bg)' }}>
                      {lensLoading ? <><Loader2 size={15} className="animate-spin" /> Analyzing...</> : <><Sparkles size={15} /> Analyze with this Lens</>}
                    </button>
                  )}
                  {lensAnalysis && (
                    <div className="p-4 rounded-xl fade-in" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                      <div className="flex items-center gap-2 mb-3">
                        <span>{ANALYSIS_PERSPECTIVES.find(p => p.id === selectedLens)?.icon}</span>
                        <span className="text-xs font-semibold uppercase tracking-wider font-body" style={{ color: 'var(--text-muted)' }}>
                          {ANALYSIS_PERSPECTIVES.find(p => p.id === selectedLens)?.name} Perspective
                        </span>
                      </div>
                      <MarkdownText text={lensAnalysis} style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }} />
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TRANSLATIONS TAB */}
          {mode === 'translations' && (
            <div className="p-4 space-y-4 fade-in">
              <h4 className="text-xs font-semibold uppercase tracking-wider font-body" style={{ color: 'var(--text-muted)' }}>Translations</h4>
              {loadingAlts ? (
                <div className="py-8 text-center"><Loader2 size={20} className="animate-spin mx-auto" style={{ color: 'var(--text-muted)' }} /></div>
              ) : (
                Object.entries(altTexts).map(([ver, text]) => (
                  <div key={ver} className="p-3 rounded-lg" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                    <span className="text-[10px] font-bold uppercase tracking-wider font-body" style={{ color: 'var(--gold-dim)' }}>{ver.toUpperCase()}</span>
                    <p className="font-display text-sm mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{text}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* NOTES TAB */}
          {mode === 'notes' && (
            <div className="p-4 flex flex-col fade-in" style={{ minHeight: '300px' }}>
              <textarea value={noteText} onChange={e => setNoteText(e.target.value)}
                placeholder="Write your reflections on this verse..."
                className="flex-1 w-full min-h-[200px] p-4 rounded-xl font-display text-base resize-none focus:outline-none mb-3"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }} />
              <button onClick={handleSave} disabled={saving}
                className="w-full py-3 rounded-xl font-body font-semibold text-sm transition-colors"
                style={{ background: 'var(--gold)', color: 'var(--bg)' }}>
                {saving ? '✓ Saved!' : 'Save Note'}
              </button>
            </div>
          )}

          {/* LINEAGE TAB */}
          {mode === 'lineage' && (
            <div className="p-4 fade-in">
              {relatedPeople.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-xs font-body mb-3" style={{ color: 'var(--text-muted)' }}>People connected to this verse:</p>
                  {relatedPeople.map(p => (
                    <div key={p.id} className="p-3 rounded-lg" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                      <div className="flex items-center gap-2 mb-1">
                        {p.messianic && <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--gold)' }} />}
                        <span className="font-display font-bold" style={{ color: p.messianic ? 'var(--gold)' : 'var(--text-primary)' }}>{p.name}</span>
                      </div>
                      {p.summary && <p className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>{p.summary}</p>}
                      {p.refs && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {p.refs.slice(0, 3).map((ref, i) => (
                            <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-body" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>{ref}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <GitBranch size={32} className="mx-auto mb-3 opacity-20" />
                  <p className="text-sm font-body" style={{ color: 'var(--text-muted)' }}>No direct lineage connections detected</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NotesView({ notes, onNav }) {
  const entries = Object.entries(notes).filter(([, v]) => v);
  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 fade-in" style={{ minHeight: 'calc(100vh - 56px)' }}>
      <h2 className="font-display text-2xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>My Notes</h2>
      {entries.length === 0 ? (
        <div className="text-center py-20 rounded-xl" style={{ border: '1px dashed var(--border)', background: 'var(--bg-card)' }}>
          <Bookmark size={36} className="mx-auto mb-3" style={{ color: 'var(--text-muted)', opacity: 0.3 }} />
          <p className="font-body text-sm" style={{ color: 'var(--text-muted)' }}>No notes yet. Tap a verse while reading to add notes.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map(([key, text]) => {
            const parts = key.split('_');
            return (
              <div
                key={key}
                className="p-4 rounded-xl cursor-pointer hover:bg-white/[0.02] transition-colors"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
                onClick={() => onNav('read', { book: parts[0], chapter: parseInt(parts[1]) })}
              >
                <h4 className="font-display font-bold mb-1" style={{ color: 'var(--gold)' }}>{parts.join(' ').replace(/_/g, ' ')}</h4>
                <p className="font-display text-sm line-clamp-2" style={{ color: 'var(--text-secondary)' }}>{text}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SearchView({ onNav, backlog, onAddToBacklog }) {
  const [query, setQuery] = useState('');
  const [localResults, setLocalResults] = useState([]);
  const [aiResults, setAiResults] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [mode, setMode] = useState('local'); // 'local' | 'ai'
  const [showBacklogPrompt, setShowBacklogPrompt] = useState(false);
  const [backlogText, setBacklogText] = useState('');

  const handleLocalSearch = (q) => {
    if (!q.trim()) { setLocalResults([]); return; }
    const lq = q.toLowerCase();
    const bookResults = LIBRARY.filter(b => b.name.toLowerCase().includes(lq)).map(b => ({ type: 'book', name: b.name, testament: b.testament }));
    const personResults = LINEAGE.filter(p => p.name.toLowerCase().includes(lq) || (p.summary || '').toLowerCase().includes(lq))
      .map(p => ({ type: 'person', name: p.name, summary: p.summary, id: p.id }));
    setLocalResults([...personResults, ...bookResults]);
  };

  const handleAiSearch = async () => {
    if (!query.trim() || aiLoading) return;
    setAiLoading(true);
    setAiResults('');
    const result = await askAI(
      [{ role: 'user', content: `Find scripture verses and passages that relate to the theme: "${query}". List 5-8 specific references with brief explanations. Format as markdown with verse references bolded.` }],
      'You are a biblical scholar with deep knowledge of all sacred texts. Find thematic and semantic connections across the Lumina library. Be specific with references (Book Chapter:Verse). Use markdown formatting.'
    );
    setAiResults(result.text || `Error: ${result.error}`);
    if (!result.text && result.error) setShowBacklogPrompt(false);
    else if (result.text && localResults.length === 0 && mode === 'local') setShowBacklogPrompt(true);
    setAiLoading(false);
  };

  const handleSearch = () => {
    if (mode === 'local') { handleLocalSearch(query); if (localResults.length === 0 && query) setShowBacklogPrompt(true); }
    else handleAiSearch();
  };

  return (
    <div className="max-w-3xl mx-auto p-4 fade-in" style={{ minHeight: 'calc(100vh - 56px)' }}>
      {/* Mode Toggle */}
      <div className="flex rounded-xl overflow-hidden mb-4" style={{ border: '1px solid var(--border)' }}>
        {[['local', 'Quick Search'], ['ai', '✨ AI Semantic']].map(([m, label]) => (
          <button key={m} onClick={() => { setMode(m); setLocalResults([]); setAiResults(''); }}
            className="flex-1 py-2.5 text-xs font-semibold font-body transition-colors"
            style={{ background: mode === m ? 'var(--gold)20' : 'var(--bg-elevated)', color: mode === m ? 'var(--gold)' : 'var(--text-muted)' }}>
            {label}
          </button>
        ))}
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
        <input type="text" value={query}
          onChange={e => { setQuery(e.target.value); if (mode === 'local') handleLocalSearch(e.target.value); }}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          placeholder={mode === 'ai' ? 'E.g. "forgiveness", "courage in darkness", "creation"...' : 'Search texts, people, references...'}
          className="w-full pl-11 pr-4 py-3.5 rounded-xl text-base font-body focus:outline-none"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }} />
        {mode === 'ai' && (
          <button onClick={handleAiSearch} disabled={aiLoading || !query.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg text-xs font-body font-semibold disabled:opacity-40 transition-colors"
            style={{ background: 'var(--gold)', color: 'var(--bg)' }}>
            {aiLoading ? <Loader2 size={12} className="animate-spin" /> : 'Search'}
          </button>
        )}
      </div>

      {/* Local Results */}
      {mode === 'local' && localResults.length > 0 && (
        <div className="space-y-2 fade-in">
          {localResults.map((r, i) => (
            <div key={i} onClick={() => r.type === 'book' ? onNav('chapters', { book: r.name }) : onNav('lineage')}
              className="p-4 rounded-xl cursor-pointer hover:bg-white/[0.02] transition-colors"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div className="flex items-center gap-2 mb-1">
                {r.type === 'person' ? <Users size={12} style={{ color: 'var(--gold)' }} /> : <Book size={12} style={{ color: 'var(--text-muted)' }} />}
                <span className="font-display font-bold" style={{ color: 'var(--text-primary)' }}>{r.name}</span>
                <span className="text-[10px] font-body uppercase" style={{ color: 'var(--text-muted)' }}>{r.type}</span>
              </div>
              {r.summary && <p className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>{r.summary}</p>}
            </div>
          ))}
        </div>
      )}

      {/* AI Results */}
      {mode === 'ai' && aiResults && (
        <div className="p-4 rounded-xl fade-in" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={14} style={{ color: 'var(--gold)' }} />
            <span className="text-xs font-semibold uppercase tracking-wider font-body" style={{ color: 'var(--text-muted)' }}>AI Results for "{query}"</span>
          </div>
          <MarkdownText text={aiResults} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }} />
        </div>
      )}

      {/* Backlog Prompt */}
      {showBacklogPrompt && query && localResults.length === 0 && mode === 'local' && (
        <div className="mt-4 p-4 rounded-xl fade-in" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <p className="text-sm font-body mb-3" style={{ color: 'var(--text-secondary)' }}>
            Can't find "{query}" in the library yet.
          </p>
          {!backlogText ? (
            <button onClick={() => { onAddToBacklog(query); setBacklogText(query); }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-body font-semibold transition-colors"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              <Plus size={12} /> Add to Backlog for future updates
            </button>
          ) : (
            <p className="text-xs font-body" style={{ color: 'var(--gold)' }}>✓ Added "{backlogText}" to your backlog</p>
          )}
        </div>
      )}

      {/* Backlog List */}
      {backlog.length > 0 && !query && (
        <div className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-widest mb-3 font-body" style={{ color: 'var(--text-muted)' }}>Your Backlog ({backlog.length})</h3>
          <div className="space-y-2">
            {backlog.map((item, i) => (
              <div key={i} className="px-4 py-3 rounded-xl flex items-center gap-3"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--text-muted)' }} />
                <span className="text-sm font-body" style={{ color: 'var(--text-secondary)' }}>{item}</span>
                <span className="text-[10px] font-body ml-auto uppercase" style={{ color: 'var(--text-muted)' }}>Pending</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!query && backlog.length === 0 && (
        <div className="text-center py-20" style={{ opacity: 0.3 }}>
          <Sparkles size={40} className="mx-auto mb-3" />
          <p className="font-body text-sm">Search texts, people, and themes</p>
          <p className="font-body text-xs mt-1">Try AI Semantic for thematic queries</p>
        </div>
      )}
    </div>
  );
}

function SettingsView({ theme, onThemeChange, isPremium, onTogglePremium }) {
  return (
    <div className="max-w-lg mx-auto p-6 fade-in" style={{ minHeight: 'calc(100vh - 56px)' }}>
      <h2 className="font-display text-2xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>Settings</h2>

      {/* Theme */}
      <div className="rounded-xl p-5 mb-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <h3 className="text-xs font-semibold uppercase tracking-widest mb-4 font-body" style={{ color: 'var(--text-muted)' }}>Theme</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'dark', label: 'Dark', icon: '🌑', desc: 'Deep ink' },
            { id: 'grey', label: 'Grey', icon: '🌫️', desc: 'Neutral' },
            { id: 'light', label: 'Light', icon: '☀️', desc: 'Parchment' },
          ].map(t => (
            <button key={t.id} onClick={() => onThemeChange(t.id)}
              className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all"
              style={{ background: theme === t.id ? 'var(--gold)15' : 'var(--bg-elevated)', border: `1px solid ${theme === t.id ? 'var(--gold)' : 'var(--border)'}` }}>
              <span style={{ fontSize: '1.5rem' }}>{t.icon}</span>
              <span className="text-xs font-body font-semibold" style={{ color: theme === t.id ? 'var(--gold)' : 'var(--text-secondary)' }}>{t.label}</span>
              <span className="text-[10px] font-body" style={{ color: 'var(--text-muted)' }}>{t.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Subscription */}
      <div className="rounded-xl p-5 mb-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <h3 className="text-xs font-semibold uppercase tracking-widest mb-4 font-body" style={{ color: 'var(--text-muted)' }}>Subscription</h3>
        <div className="flex items-center justify-between p-4 rounded-xl mb-3"
          style={{ background: isPremium ? 'var(--gold)10' : 'var(--bg-elevated)', border: `1px solid ${isPremium ? 'var(--gold)40' : 'var(--border)'}` }}>
          <div className="flex items-center gap-3">
            <Crown size={20} style={{ color: isPremium ? 'var(--gold)' : 'var(--text-muted)' }} />
            <div>
              <p className="text-sm font-body font-semibold" style={{ color: 'var(--text-primary)' }}>{isPremium ? 'Premium' : 'Free Tier'}</p>
              <p className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>{isPremium ? 'All features unlocked' : '1 active book, no Analysis Lens'}</p>
            </div>
          </div>
          {isPremium && <span className="text-[10px] font-body font-bold uppercase" style={{ color: 'var(--gold)' }}>Active</span>}
        </div>
        {!isPremium && (
          <button onClick={onTogglePremium}
            className="w-full py-3 rounded-xl font-body font-semibold text-sm flex items-center justify-center gap-2"
            style={{ background: 'var(--gold)', color: 'var(--bg)' }}>
            <Crown size={15} /> Upgrade to Premium
          </button>
        )}
        {isPremium && (
          <button onClick={onTogglePremium}
            className="w-full py-2 rounded-xl font-body text-xs"
            style={{ color: 'var(--text-muted)' }}>
            Downgrade to Free
          </button>
        )}
        {/* Premium features list */}
        <div className="mt-4 space-y-2">
          {['Analysis Lens — 7 religious perspectives', 'Chapter Analysis Modal', 'Simple Translation Mode', 'Unlimited library access'].map(f => (
            <div key={f} className="flex items-center gap-2">
              <div className="w-1 h-1 rounded-full" style={{ background: 'var(--gold)', opacity: 0.6 }} />
              <span className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>{f}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Titles Reference */}
      <div className="rounded-xl p-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <h3 className="text-xs font-semibold uppercase tracking-widest mb-4 font-body" style={{ color: 'var(--text-muted)' }}>Title Progression</h3>
        <div className="space-y-2">
          {TITLES.map(t => (
            <div key={t.name} className="flex items-center gap-3">
              <span style={{ fontSize: '1rem', width: '1.5rem' }}>{t.icon}</span>
              <span className="text-sm font-display font-bold" style={{ color: t.color, width: '5rem' }}>{t.name}</span>
              <span className="text-xs font-body" style={{ color: 'var(--text-muted)' }}>{t.max === Infinity ? `${t.min}+ chapters` : `${t.min}–${t.max} chapters`}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   SECTION 7 — NAVIGATION BAR
   ═══════════════════════════════════════════════════════ */

function NavBar({ view, onNav, book, chapter, version, onVersionChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isReading = view === 'read';
  const bookData = LIBRARY.find(b => b.name === book);

  const handleChapterNav = (dir) => {
    const newCh = chapter + dir;
    if (bookData && newCh >= 1 && newCh <= bookData.chapters) {
      onNav('read', { book, chapter: newCh });
    }
  };

  return (
    <nav className="h-14 flex items-center justify-between px-3 sticky top-0 z-40" style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
      {/* Left */}
      <div className="flex items-center gap-1 shrink-0">
        <button onClick={() => onNav('home')} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
          <Home size={18} style={{ color: 'var(--text-muted)' }} />
        </button>
        {view !== 'home' && (
          <button
            onClick={() => {
              if (isReading) onNav('chapters', { book });
              else if (view === 'chapters') onNav('collection', { id: bookData?.testament });
              else if (view === 'collection') onNav('library');
              else onNav('home');
            }}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors"
          >
            <ArrowLeft size={18} style={{ color: 'var(--text-muted)' }} />
          </button>
        )}
      </div>

      {/* Center */}
      <div className="flex-1 flex justify-center px-2">
        {isReading ? (
          <div className="flex items-center gap-1 rounded-lg px-1 py-1" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
            <button onClick={() => handleChapterNav(-1)} disabled={chapter <= 1} className="p-1.5 rounded disabled:opacity-20 hover:bg-white/5 transition-colors">
              <ChevronLeft size={14} style={{ color: 'var(--text-secondary)' }} />
            </button>
            <button onClick={() => onNav('chapters', { book })} className="px-3">
              <span className="font-display font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{book} Ch {chapter}</span>
            </button>
            <button onClick={() => handleChapterNav(1)} disabled={!bookData || chapter >= bookData.chapters} className="p-1.5 rounded disabled:opacity-20 hover:bg-white/5 transition-colors">
              <ChevronRight size={14} style={{ color: 'var(--text-secondary)' }} />
            </button>
          </div>
        ) : (
          <h1 className="font-display font-bold text-lg truncate" style={{ color: 'var(--text-primary)' }}>
            {view === 'home' ? 'Lumina' : view === 'lineage' ? 'Lineage' : view === 'library' ? 'Library' : view === 'search' ? 'Search' : view === 'notes' ? 'Notes' : view === 'chapters' ? book : view === 'collection' ? COLLECTIONS.find(c => c.id === book)?.title || '' : 'Lumina'}
          </h1>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-1 shrink-0">
        {isReading && bookData?.hasAlts && (
          <select
            value={version}
            onChange={e => onVersionChange(e.target.value)}
            className="text-[10px] font-bold rounded-lg py-1.5 px-1 font-body focus:outline-none cursor-pointer w-14"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
          >
            {VERSIONS.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
        )}

        <div className="hidden md:flex items-center gap-0.5">
          {[
            { icon: GitBranch, v: 'lineage' },
            { icon: Bookmark, v: 'notes' },
            { icon: Search, v: 'search' },
            { icon: Settings, v: 'settings' },
          ].map(({ icon: Icon, v }) => (
            <button key={v} onClick={() => onNav(v)} className="p-2 rounded-lg hover:bg-white/5 transition-colors" style={{ color: view === v ? 'var(--gold)' : 'var(--text-muted)' }}>
              <Icon size={18} />
            </button>
          ))}
        </div>

        <div className="md:hidden relative">
          <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
            <Menu size={18} style={{ color: 'var(--text-muted)' }} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-12 w-44 rounded-xl p-2 z-50 fade-in shadow-xl" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)' }}>
              {[
                { icon: GitBranch, label: 'Lineage', v: 'lineage' },
                { icon: Bookmark, label: 'Notes', v: 'notes' },
                { icon: Search, label: 'Search', v: 'search' },
                { icon: Library, label: 'Library', v: 'library' },
                { icon: Settings, label: 'Settings', v: 'settings' },
              ].map(({ icon: Icon, label, v }) => (
                <button key={v} onClick={() => { onNav(v); setMenuOpen(false); }}
                  className="flex items-center gap-3 w-full p-3 rounded-lg text-sm font-body font-medium hover:bg-white/5 transition-colors"
                  style={{ color: 'var(--text-secondary)' }}>
                  <Icon size={16} /> {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

/* ═══════════════════════════════════════════════════════
   SECTION 8 — APP ROOT
   ═══════════════════════════════════════════════════════ */

export default function App() {
  const [view, setView] = useState('home');
  const [book, setBook] = useState(null);
  const [chapter, setChapter] = useState(null);
  const [collectionId, setCollectionId] = useState(null);
  const [version, setVersion] = useState('kjv');
  const [selectedVerse, setSelectedVerse] = useState(null);
  const [notes, setNotes] = useLocalStorage('lumina_notes', {});
  const [readChapters, setReadChapters] = useLocalStorage('lumina_read', {});
  const [lastRead, setLastRead] = useLocalStorage('lumina_lastread', null);
  const [history, setHistory] = useLocalStorage('lumina_history', []);
  const [theme, setTheme] = useLocalStorage('lumina_theme', 'dark');
  const [isPremium, setIsPremium] = useLocalStorage('lumina_premium', false);
  const [backlog, setBacklog] = useLocalStorage('lumina_backlog', []);

  const readCount = Object.keys(readChapters).length;

  // Apply theme to document root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-light', 'theme-grey', 'theme-dark');
    if (theme !== 'dark') root.classList.add(`theme-${theme}`);
  }, [theme]);

  const nav = useCallback((v, params = {}) => {
    setSelectedVerse(null);
    if (v === 'home' || v === 'library') { setBook(null); setChapter(null); setCollectionId(null); }
    if (v === 'read' && params.book && params.chapter) {
      setBook(params.book);
      setChapter(params.chapter);
      setLastRead({ book: params.book, chapter: params.chapter });
      setHistory(prev => {
        const filtered = prev.filter(h => !(h.book === params.book && h.chapter === params.chapter));
        return [{ book: params.book, chapter: params.chapter }, ...filtered].slice(0, 10);
      });
    } else if (v === 'chapters' && params.book) {
      setBook(params.book); setChapter(null);
    } else if (v === 'collection' && params.id) {
      setCollectionId(params.id); setBook(null);
    }
    setView(v);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [setLastRead, setHistory]);

  const toggleRead = useCallback((b, c) => {
    const key = `${b}_${c}`;
    setReadChapters(prev => { const next = { ...prev }; if (next[key]) delete next[key]; else next[key] = true; return next; });
  }, [setReadChapters]);

  const saveNote = useCallback((key, text) => {
    setNotes(prev => ({ ...prev, [key]: text }));
  }, [setNotes]);

  const addToBacklog = useCallback((item) => {
    setBacklog(prev => prev.includes(item) ? prev : [...prev, item]);
  }, [setBacklog]);

  return (
    <div className="app">
      <style>{css + lightCss + greyCss}</style>
      <NavBar
        view={view}
        onNav={nav}
        book={view === 'collection' ? collectionId : book}
        chapter={chapter}
        version={version}
        onVersionChange={setVersion}
        theme={theme}
      />
      <main style={{ minHeight: 'calc(100vh - 56px)' }}>
        {view === 'home' && <HomeView lastRead={lastRead} onNav={nav} readCount={readCount} history={history} />}
        {view === 'library' && <LibraryView onNav={nav} />}
        {view === 'collection' && collectionId && <CollectionView collectionId={collectionId} onNav={nav} />}
        {view === 'chapters' && book && <ChapterSelectView book={book} onNav={nav} readChapters={readChapters} onToggleRead={toggleRead} />}
        {view === 'read' && book && chapter && (
          <ReaderView book={book} chapter={chapter} version={version} onNav={nav}
            onSelectVerse={setSelectedVerse} readChapters={readChapters} onToggleRead={toggleRead} isPremium={isPremium} />
        )}
        {view === 'lineage' && <LineageExplorer onNavigateToRef={() => nav('search')} />}
        {view === 'notes' && <NotesView notes={notes} onNav={nav} />}
        {view === 'search' && <SearchView onNav={nav} backlog={backlog} onAddToBacklog={addToBacklog} />}
        {view === 'settings' && (
          <SettingsView theme={theme} onThemeChange={setTheme} isPremium={isPremium} onTogglePremium={() => setIsPremium(p => !p)} />
        )}
      </main>

      {selectedVerse && book && chapter && (
        <StudyModal verse={selectedVerse} book={book} chapter={chapter} version={version}
          onClose={() => setSelectedVerse(null)} notes={notes} onSaveNote={saveNote} isPremium={isPremium} />
      )}
    </div>
  );
}
