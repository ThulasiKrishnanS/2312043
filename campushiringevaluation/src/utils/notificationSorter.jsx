const priorityWeights = {
    Placement: 3,
    Results: 2,
    Events: 1
};

export function sortNotifications(notificationsArray)
{
    if(!Array.isArray(notificationsArray)) return [];
    return [...notificationsArray].sort((o,p) => {
        const weighto = priorityWeights[o.Type] || 0;
        const weightp = priorityWeights[p.Type] || 0;
        if(weighto!==weightp)
        {
            return weightp - weighto;
        }

        return new Date(p.Timestamp) - new Date(o.Timestamp);
    });
}
