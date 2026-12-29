const c=(f,...n)=>n.map(x=>['fig-'+f,x]);
module.exports={
'thinking-one-step-ahead':{},
'nashs-balance-point':{click:c('gs3-beach','Many moves')},
'bluffing-and-penalty-kicks':{click:[...c('gs4-shoot','Left','Left','Left','Left','Left','Left','Left','Right','Left','Left','Left')]},
'games-that-evolution-plays':{set:{'gs6-g':13,'gs6-s':60}},
'the-art-of-the-auction':{set:{'gs7-b':62},click:c('gs7-bid','Bid')},
'no-perfect-vote':{click:c('gs9-tactic','Instant run-off','B A C')},
'matching-pupils-and-kidneys':{set:{'gs10-cl':40,'gs10-n':30},click:[...c('gs10-stable','Next step','Next step'),...c('gs10-kidney','Circles of three','A stranger gives'),...c('gs10-ttc','Next step')]}};
