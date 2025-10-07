import { useEffect, useState } from "react";

interface IdeaDO {
    id: number;
    title: string;
    description: string;
    can_vote: boolean;
    votes: number;
}

const server_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:5000';

interface IProps {
    idea: IdeaDO;
    onVote: (idea_id: number) => {};
}

const IdeaComponent = ({ idea, onVote }: IProps) => {
    const [collapsed, setCollapsed] = useState(true);
    const toggle = () => {
        setCollapsed(!collapsed);
    }
    return (
        <div className="border">
            <div className="flex items-center">
                <button className="bg-gray-300 py-1 px-3 ml-1" onClick={toggle}>{collapsed ? '>' : 'v'}</button>
                <h3 className="text-xl font-medium text-left px-2 grow">{idea.title}</h3>
                {Boolean(idea.can_vote) &&
                    <button
                        className="text-blue-700 border border-blue-500 py-1 px-4 mr-1"
                        onClick={() => onVote(idea.id)}>
                        <span>Проголосовать</span>
                    </button>}
            </div>
            {!collapsed && <div>{idea.description}</div>}        
        </div>
    );
}

export default function Page() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<any>(null);
    const [ideas, setIdeas] = useState<IdeaDO[]>([]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await fetch(server_URL + '/api/ideas');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const result = await response.json();
            setIdeas(result as IdeaDO[]);
        } catch (err: any) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }

    const onVote = async (idea_id: number) => {
        const headers = { 'Content-Type': 'application/json' };
        const response = await fetch(server_URL + '/api/vote', {
            method: 'POST',
            body: JSON.stringify({ idea_id }),
            headers,
        });
        console.log(response);

        if (response.status === 409) {
            window.alert('Превышен лимит голосования');
        } else
            if (response.status === 201) {
                fetchData();
            } else {
                window.alert(response.statusText);
            }
    }

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) return <p>Loading...</p>;
    if (error) return <p>Error: {error.message}</p>;

    return (
        <>
            <h1 className="text-3xl font-large">Kids-apps</h1>
            <div className="flex flex-col gap-1 max-w-5xl mx-auto">
                {ideas.map(idea => (
                    <IdeaComponent key={idea.id} idea={idea} onVote={onVote} />
                ))}
            </div>
        </>
    );
}