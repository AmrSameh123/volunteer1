const calculateScore = (studentSkills, opportunitySkills) => {
  if (!studentSkills || !opportunitySkills) return 0;

  const matches = studentSkills.filter(skill =>
    opportunitySkills.some(oppSkill => oppSkill.toLowerCase() === skill.toLowerCase())
  );

  return matches.length;
};

const recommendOpportunities = (student, opportunities) => {
  return opportunities
    .map(opp => {
      const score = calculateScore(student.skills, opp.requiredSkills);
      return { ...opp.toObject(), score };
    })
    .filter(opp => opp.score > 0)
    .sort((a, b) => b.score - a.score);
};

module.exports = { calculateScore, recommendOpportunities };
