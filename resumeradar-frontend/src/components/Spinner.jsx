import React, { useMemo } from 'react';

const Spinner = ({ size = 20, color = "#06060a" }) => {
    const style = useMemo(() => ({
        display: "inline-block", width: size, height: size, flexShrink: 0,
        border: `2.5px solid ${color}30`, borderTopColor: color,
        borderRadius: "50%", animation: "spin .65s linear infinite",
    }), [size, color]);

    return <span style={style} />;
};

export default React.memo(Spinner);
